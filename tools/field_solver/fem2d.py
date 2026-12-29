"""2D quasi-static FEM reference for a differential microstrip cross-section.

This is an OFFLINE calibration tool, not a runtime dependency of the EDA
extension.  It uses scikit-fem (BSD-3-Clause) to solve Laplace's equation,
extracts the odd-mode capacitance in air and in the actual stackup, and
returns Zdiff = 2 * Zodd.

Model included: rectangular copper traces (bottom width = W1), substrate,
air, and a conformal solder-mask layer (C1 = 1 mil over substrate,
C2 = 0.6 mil over copper, Dk = 3.8, JLC defaults).  Trapezoidal etch,
copper roughness, via/connector discontinuities and finite-line effects are
NOT included.
"""
from __future__ import annotations

import math
from typing import Iterable

import numpy as np
from scipy.sparse.linalg import spsolve
from skfem import BilinearForm, Basis, ElementTriP0, ElementTriP1, MeshTri
from skfem.helpers import dot, grad

EPS0 = 8.8541878128e-12
C0 = 299792458.0
MIL_UM = 25.4


def make_axis(values: Iterable[float], target: float) -> np.ndarray:
    values = sorted(set(round(float(v), 9) for v in values))
    out: list[float] = []
    for a, b in zip(values[:-1], values[1:]):
        count = max(1, int(math.ceil((b - a) / target)))
        out.extend(np.linspace(a, b, count, endpoint=False).tolist())
    out.append(values[-1])
    return np.array(out)


def mesh_rect(xs: np.ndarray, ys: np.ndarray) -> MeshTri:
    nx, ny = len(xs), len(ys)
    X, Y = np.meshgrid(xs, ys, indexing="ij")
    pts = np.column_stack([X.ravel(), Y.ravel()])
    tris: list[list[int]] = []
    for i in range(nx - 1):
        for j in range(ny - 1):
            p = i * ny + j
            q = (i + 1) * ny + j
            tris.append([p, q, p + 1])
            tris.append([p + 1, q, q + 1])
    return MeshTri(pts.T, np.array(tris).T)


def fem_diff_outer(
    h_um: float,
    er: float,
    t_um: float,
    w_mil: float,
    s_mil: float,
    *,
    resolution: int = 12,
    use_mask: bool = True,
    air_mult: float = 6.0,
) -> dict:
    """Return {"z": Zdiff_ohm, "nodes": n, "elements": m} for a microstrip pair."""
    w = w_mil * MIL_UM
    s = s_mil * MIL_UM
    h = h_um
    t = t_um
    H = h + t + max(air_mult * h, 800.0)
    L = 2 * (w + s) + max(2 * air_mult * h, 1600.0)
    x1 = -(w + s) / 2.0
    target = min(w, h, 2.0 * t) / resolution
    xs = make_axis([-L / 2, x1 - w / 2, x1 + w / 2, -x1 - w / 2, -x1 + w / 2, L / 2], target)
    ys = make_axis([0.0, h, h + t, H], target)
    mesh = mesh_rect(xs, ys)
    basis = Basis(mesh, ElementTriP1(), intorder=2)
    b0 = Basis(mesh, ElementTriP0(), intorder=2)
    centers = mesh.p[:, mesh.t].mean(axis=1)
    Xc, Yc = centers
    eps = np.ones(len(Xc))
    eps[Yc < h] = er
    if use_mask:
        in_trace = ((Xc >= x1 - w / 2) & (Xc <= x1 + w / 2)) | (
            (Xc >= -x1 - w / 2) & (Xc <= -x1 + w / 2)
        )
        mask_top = np.where(in_trace, h + t + 0.6 * MIL_UM, h + 1.0 * MIL_UM)
        eps[(Yc >= h) & (Yc <= mask_top)] = 3.8

    @BilinearForm
    def stiffness(u, v, w_):
        return w_.eps * dot(grad(u), grad(v))

    A = stiffness.assemble(basis, eps=b0.interpolate(eps))
    A1 = stiffness.assemble(basis, eps=b0.interpolate(np.ones(len(eps))))

    xy = mesh.p.T
    x, y = xy[:, 0], xy[:, 1]
    fixed = np.zeros(len(x), dtype=bool)
    value = np.zeros(len(x))
    fixed[np.abs(y) < 1e-9] = True
    for center, sign in ((x1, 1.0), (-x1, -1.0)):
        mask = (
            (x >= center - w / 2 - 1e-9)
            & (x <= center + w / 2 + 1e-9)
            & (y >= h - 1e-9)
            & (y <= h + t + 1e-9)
        )
        fixed[mask] = True
        value[mask] = 0.5 * sign

    free = np.where(~fixed)[0]
    fixed_idx = np.where(fixed)[0]
    u = np.zeros(len(x))
    u[fixed_idx] = value[fixed_idx]
    u[free] = spsolve(
        A[free][:, free].tocsc(), -A[free][:, fixed_idx] @ value[fixed_idx]
    )
    ua = np.zeros(len(x))
    ua[fixed_idx] = value[fixed_idx]
    ua[free] = spsolve(
        A1[free][:, free].tocsc(), -A1[free][:, fixed_idx] @ value[fixed_idx]
    )

    # V1=+0.5, V2=-0.5 -> C_odd = 4W = 2*eps0*(u^T A u)
    c_odd = 2.0 * EPS0 * float(u @ A @ u)
    c_air = 2.0 * EPS0 * float(ua @ A1 @ ua)
    z_odd = 1.0 / (C0 * math.sqrt(c_odd * c_air))
    return {"z": 2.0 * z_odd, "nodes": len(x), "elements": len(Xc)}


def plugin_z_outer(h_um: float, er: float, t_um: float, w_mil: float, s_mil: float) -> float:
    """Python port of the extension's IPC-2141 differential microstrip estimate."""
    h = h_um / MIL_UM
    t = t_um / MIL_UM
    w = w_mil
    s = s_mil
    z0 = (87.0 / math.sqrt(er + 1.41)) * math.log((5.98 * h) / (0.8 * w + t))
    return 2.0 * z0 * (1.0 - 0.55 * math.exp(-0.96 * s / h))


def fem_diff_inner(
    h1_um: float,
    h2_um: float,
    er1: float,
    er2: float,
    t_um: float,
    w_mil: float,
    s_mil: float,
    *,
    resolution: int = 12,
    air_mult: float = 6.0,
) -> dict:
    """2D FEM odd-mode Zdiff for an internal differential pair."""
    w = w_mil * MIL_UM
    s = s_mil * MIL_UM
    t = t_um
    h2 = h2_um
    h1 = h1_um
    H = h1 + h2 + t
    L = 2 * (w + s) + max(2 * air_mult * max(h1, h2), 1600.0)
    x1 = -(w + s) / 2.0
    target = min(w, max(min(h1, h2), 1.0), 2.0 * t) / resolution
    xs = make_axis([-L / 2, x1 - w / 2, x1 + w / 2, -x1 - w / 2, -x1 + w / 2, L / 2], target)
    ys = make_axis([0.0, h2, h2 + t, H], target)
    mesh = mesh_rect(xs, ys)
    basis = Basis(mesh, ElementTriP1(), intorder=2)
    b0 = Basis(mesh, ElementTriP0(), intorder=2)
    centers = mesh.p[:, mesh.t].mean(axis=1)
    Xc, Yc = centers
    eps = np.full(len(Xc), er2, dtype=float)
    eps[Yc > h2 + t] = er1
    # 只把两根铜线所在区域设为空气/铜（eps=1），线间树脂仍保留介质。
    strip_band = (Yc >= h2) & (Yc <= h2 + t)
    strip_mask = strip_band & (
        (np.abs(Xc - x1) <= w / 2.0 + 1e-9) | (np.abs(Xc + x1) <= w / 2.0 + 1e-9)
    )
    eps[strip_mask] = 1.0

    @BilinearForm
    def stiffness(u, v, w_):
        return w_.eps * dot(grad(u), grad(v))

    A = stiffness.assemble(basis, eps=b0.interpolate(eps))
    A1 = stiffness.assemble(basis, eps=b0.interpolate(np.ones(len(eps))))

    xy = mesh.p.T
    x, y = xy[:, 0], xy[:, 1]
    fixed = np.zeros(len(x), dtype=bool)
    value = np.zeros(len(x))
    fixed[np.abs(y) < 1e-9] = True
    fixed[np.abs(y - H) < 1e-9] = True
    for center, sign in ((x1, 1.0), (-x1, -1.0)):
        mask = (
            (x >= center - w / 2 - 1e-9)
            & (x <= center + w / 2 + 1e-9)
            & (y >= h2 - 1e-9)
            & (y <= h2 + t + 1e-9)
        )
        fixed[mask] = True
        value[mask] = 0.5 * sign

    free = np.where(~fixed)[0]
    fixed_idx = np.where(fixed)[0]
    u = np.zeros(len(x))
    u[fixed_idx] = value[fixed_idx]
    u[free] = spsolve(A[free][:, free].tocsc(), -A[free][:, fixed_idx] @ value[fixed_idx])
    ua = np.zeros(len(x))
    ua[fixed_idx] = value[fixed_idx]
    ua[free] = spsolve(A1[free][:, free].tocsc(), -A1[free][:, fixed_idx] @ value[fixed_idx])

    c_odd = 2.0 * EPS0 * float(u @ A @ u)
    c_air = 2.0 * EPS0 * float(ua @ A1 @ ua)
    z_odd = 1.0 / (C0 * math.sqrt(c_odd * c_air))
    return {"z": 2.0 * z_odd, "nodes": len(x), "elements": len(Xc)}
