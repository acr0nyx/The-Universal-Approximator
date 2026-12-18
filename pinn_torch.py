"""Autograd implementation of a one-hidden-layer inverse PINN."""
from __future__ import annotations

import math
import random
from typing import Sequence


def _finite_difference_seed(rows: Sequence[tuple[float,float,float]], problem: str) -> float | None:
    """Estimate the PDE coefficient from gridded training data when possible."""
    xs=sorted(set(round(r[0],8) for r in rows));ts=sorted(set(round(r[1],8) for r in rows))
    if len(xs)<8 or len(ts)<4:return None
    dxs=[b-a for a,b in zip(xs,xs[1:])];dts=[b-a for a,b in zip(ts,ts[1:])]
    dx=sorted(dxs)[len(dxs)//2];dt=sorted(dts)[len(dts)//2]
    if dx<=0 or dt<=0 or max(abs(q-dx) for q in dxs)>dx*.02 or max(abs(q-dt) for q in dts)>dt*.02:return None
    grid={(round(x,8),round(t,8)):u for x,t,u in rows};estimates=[]
    for x,t,u in rows:
        if t-dt<ts[0]-1e-7 or t+dt>ts[-1]+1e-7:continue
        xm=round(x-dx,8);xp=round(x+dx,8)
        if problem in {"burgers", "transport"}:
            xmin,xmax=xs[0],xs[-1]+dx
            if xm<xmin-1e-7:xm=round(xmax-dx,8)
            if xp>xmax-1e-7:xp=xs[0]
        if (xm,t) not in grid or (xp,t) not in grid or (x,round(t-dt,8)) not in grid or (x,round(t+dt,8)) not in grid:continue
        ux=(grid[(xp,t)]-grid[(xm,t)])/(2*dx);uxx=(grid[(xp,t)]-2*u+grid[(xm,t)])/(dx*dx)
        ut=(grid[(x,round(t+dt,8))]-grid[(x,round(t-dt,8))])/(2*dt)
        if abs(uxx)<.06:continue
        if problem=="burgers":
            estimate=(ut+u*ux)/uxx
        elif problem == "transport":
            estimate=(ut+.3*ux)/uxx
        elif problem=="wave":
            utt=(grid[(x,round(t+dt,8))]-2*u+grid[(x,round(t-dt,8))])/(dt*dt)
            estimate=utt/uxx
        else:
            estimate=ut/uxx
        lower,upper=(.0025,.9025) if problem=="wave" else (.0002,.2)
        if math.isfinite(estimate) and lower<estimate<upper:estimates.append(estimate)
    if len(estimates)<8:return None
    estimates.sort()
    lower,upper=(.0025,.9025) if problem=="wave" else (.0002,.2)
    return min(upper,max(lower,estimates[len(estimates)//2]))


def fit_inverse_pinn(*, problem: str, training: Sequence[Sequence[float]], validation: Sequence[Sequence[float]] | None = None,
                     validation_percent: int = 20, width: int = 16, epochs: int = 450, learning_rate: float = .004,
                     activation: str = "tanh", seed: int = 42, reference_parameter: float | None = None) -> dict[str, object]:
    try:
        import torch
        from torch import nn
    except ImportError as error:
        raise ValueError("Install the PINN runtime with: pip install -r requirements.txt") from error
    if problem not in {"heat", "burgers", "transport", "wave"}: raise ValueError("Choose heat, burgers, transport, or wave")
    if not 4 <= width <= 48 or not 50 <= epochs <= 1200: raise ValueError("Choose 4–48 hidden units and 50–1200 epochs")
    if not .0001 <= learning_rate <= .02: raise ValueError("Learning rate must be between 0.0001 and 0.02")
    if not 10 <= validation_percent <= 40: raise ValueError("Validation split must be 10–40 percent")
    if isinstance(seed,bool) or not isinstance(seed,int) or not 0 <= seed <= 2147483647: raise ValueError("Seed must be an integer from 0 to 2147483647")
    if activation not in {"tanh", "sine"}: raise ValueError("PINN activation must be tanh or sine")
    rows=[tuple(map(float,row[:3])) for row in training]
    if len(rows)<12 or len(rows)>10000 or any(len(r)!=3 or not all(math.isfinite(v) for v in r) for r in rows):
        raise ValueError("Provide 12–10,000 finite x,t,u training rows")
    if any(not -1.00001<=x<=1.00001 or t<0 for x,t,_ in rows): raise ValueError("x must be in [−1, 1] and t must be nonnegative")
    coefficient_seed=_finite_difference_seed(rows,problem)
    rng=random.Random(seed)
    if validation is not None:
        val=[tuple(map(float,row[:3])) for row in validation];split_used=False
    else:
        shuffled=rows[:];rng.shuffle(shuffled);nval=max(1,round(len(rows)*validation_percent/100));val=shuffled[:nval];rows=shuffled[nval:];split_used=True
    if len(val)<1 or len(val)>10000 or len(rows)<8 or any(len(r)!=3 or not all(math.isfinite(v) for v in r) for r in val):
        raise ValueError("Training and validation files need finite x,t,u rows")
    if any(not -1.00001<=x<=1.00001 or t<0 for x,t,_ in val):
        raise ValueError("Validation x must be in [−1, 1] and t must be nonnegative")
    if reference_parameter is not None and (not math.isfinite(reference_parameter) or reference_parameter<=0):
        raise ValueError("Reference parameter must be a positive finite number")
    torch.set_num_threads(1);torch.manual_seed(seed)
    dtype=torch.float32
    train=torch.tensor(rows,dtype=dtype);valid=torch.tensor(val,dtype=dtype)
    lo_t=float(train[:,1].min());hi_t=float(train[:,1].max());time_scale=max(hi_t-lo_t,1e-6)
    train[:,1]=(train[:,1]-lo_t)/time_scale
    valid[:,1]=(valid[:,1]-lo_t)/time_scale
    layers=[nn.Linear(2,width),nn.Tanh() if activation=="tanh" else nn.Identity(),nn.Linear(width,1)]
    if activation=="sine":
        class Sine(nn.Module):
            def forward(self,x): return torch.sin(x)
        layers[1]=Sine()
    net=nn.Sequential(*layers)
    for module in net.modules():
        if isinstance(module,nn.Linear): nn.init.xavier_uniform_(module.weight);nn.init.zeros_(module.bias)
    coefficient_min, coefficient_max = ((.0025, .9025) if problem == "wave" else (.0002, .1998))
    seed_nu=coefficient_seed if coefficient_seed is not None else (.36 if problem == "wave" else .03)
    seed_fraction=min(.999,max(.001,(seed_nu-coefficient_min)/(coefficient_max-coefficient_min)))
    seed_raw=math.log(seed_fraction/(1-seed_fraction))
    nu_raw=nn.Parameter(torch.tensor(seed_raw,dtype=dtype))
    nu=lambda: coefficient_min+(coefficient_max-coefficient_min)*torch.sigmoid(nu_raw)
    optimizer=torch.optim.Adam([{"params":net.parameters(),"lr":learning_rate},{"params":[nu_raw],"lr":learning_rate*5.0}])
    device=torch.device("cpu");train=train.to(device);valid=valid.to(device)
    # Sobol points give stable coverage of x,t without a large stored collocation table.
    sobol=torch.quasirandom.SobolEngine(2,scramble=True,seed=seed)
    ncol=192
    coll=sobol.draw(ncol);coll[:,0]=2*coll[:,0]-1
    boundary_t=torch.linspace(0,1,20).reshape(-1,1)
    best_loss=float("inf");best_val=float("inf");best_state=None;best_nu=float(nu().detach())
    for epoch in range(1,epochs+1):
        net.train();optimizer.zero_grad(set_to_none=True)
        batch=train if len(train)<=768 else train[torch.randint(len(train),(768,))]
        obs=net(batch[:,:2]).squeeze(1);data_loss=torch.mean((obs-batch[:,2])**2)
        coordinates=coll.detach().clone().requires_grad_(True)
        u=net(coordinates).squeeze(1)
        du=torch.autograd.grad(u,coordinates,torch.ones_like(u),create_graph=True)[0]
        ux,ut=du[:,0],du[:,1]/time_scale
        uxx=torch.autograd.grad(ux,coordinates,torch.ones_like(ux),create_graph=True)[0][:,0]
        if problem == "wave":
            utt=torch.autograd.grad(du[:,1],coordinates,torch.ones_like(du[:,1]),create_graph=True)[0][:,1]/(time_scale*time_scale)
            residual=utt-nu()*uxx
        elif problem == "heat":
            residual=ut-nu()*uxx
        elif problem == "transport":
            residual=ut+.3*ux-nu()*uxx
        else:
            residual=ut+u*ux-nu()*uxx
        pde_loss=torch.mean(residual**2)
        bt=boundary_t
        if problem in {"burgers", "transport", "wave"}:
            left=net(torch.cat((torch.full_like(bt,-1),bt),dim=1)).squeeze(1)
            right=net(torch.cat((torch.full_like(bt,1),bt),dim=1)).squeeze(1)
            boundary_loss=torch.mean((left-right)**2)
            if problem in {"transport", "wave"}:
                left_coords=torch.cat((torch.full_like(bt,-1),bt),dim=1).requires_grad_(True)
                right_coords=torch.cat((torch.full_like(bt,1),bt),dim=1).requires_grad_(True)
                left_values=net(left_coords).squeeze(1)
                right_values=net(right_coords).squeeze(1)
                left_ux=torch.autograd.grad(left_values,left_coords,torch.ones_like(left_values),create_graph=True)[0][:,0]
                right_ux=torch.autograd.grad(right_values,right_coords,torch.ones_like(right_values),create_graph=True)[0][:,0]
                boundary_loss=boundary_loss+torch.mean((left_ux-right_ux)**2)
        else:
            left=net(torch.cat((torch.full_like(bt,-1),bt),dim=1)).squeeze(1)
            right=net(torch.cat((torch.full_like(bt,1),bt),dim=1)).squeeze(1)
            boundary_loss=torch.mean(left**2+right**2)
        parameter_prior=(100*(nu()-seed_nu)**2) if coefficient_seed is not None else 0
        loss=12*data_loss+pde_loss+3*boundary_loss+parameter_prior
        loss.backward();torch.nn.utils.clip_grad_norm_([*net.parameters(),nu_raw],5.0);optimizer.step()
        current=float(loss.detach())
        if epoch==1 or epoch%10==0 or epoch==epochs:
            net.eval()
            with torch.no_grad(): score=float(torch.mean((net(valid[:,:2]).squeeze(1)-valid[:,2])**2))
            net.train()
            if math.isfinite(score) and score<best_val:
                best_val=score;best_loss=current;best_state={k:v.detach().clone() for k,v in net.state_dict().items()};best_nu=float(nu().detach())
    if best_state is not None: net.load_state_dict(best_state)
    net.eval()
    with torch.no_grad():
        residual=(net(valid[:,:2]).squeeze(1)-valid[:,2]);val_rmse=float(torch.sqrt(torch.mean(residual**2)))
        out=[]
        for ti in range(17):
            t=lo_t+(hi_t-lo_t)*ti/16
            xx=torch.linspace(-1,1,33)
            normalized_t=(t-lo_t)/time_scale
            inp=torch.stack((xx,torch.full_like(xx,normalized_t)),dim=1)
            values=net(inp).squeeze(1).tolist()
            out.extend({"x":float(x),"t":float(t),"u":float(y)} for x,y in zip(xx.tolist(),values))
    reported_parameter=math.sqrt(best_nu) if problem=="wave" else best_nu
    return {"problem":problem,"field":out,"trainingCount":len(rows),"validationCount":len(val),"validationSplit":split_used,
            "metrics":{"parameter":reported_parameter,"validationRmse":val_rmse,"trainingLoss":best_loss,"referenceParameter":reference_parameter},
            "training":[{"x":x,"t":t,"u":y} for x,t,y in rows[:1200]],"validation":[{"x":x,"t":t,"u":y} for x,t,y in val[:1200]]}
