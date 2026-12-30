/** Closed-form physics solver for single-phase AC RLC circuits. */
export const DEFAULTS = {
  V: 230,   // Volts RMS (Indian mains)
  R: 10,    // Ohms
  L_mH: 100, // millihenries
  C_uF: 100, // microfarads
  f: 50,    // Hz
};

export function solveCircuit(params, mode = 'series') {
  const R = Math.max(0.5, Number(params.R));
  const L = Math.max(1e-4, Number(params.L_mH) * 1e-3);
  const C = Math.max(1e-7, Number(params.C_uF) * 1e-6);
  const f = Math.max(1, Number(params.f));
  const V = Number(params.V || 230);

  const omega = 2 * Math.PI * f;
  const XL = omega * L;
  const XC = 1 / (omega * C);
  const Xnet = XL - XC;

  // Resonant frequency & series bandwidth / Q
  const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const w0 = 2 * Math.PI * fr;
  const qSeries = (1 / R) * Math.sqrt(L / C);
  const bw = fr / qSeries;
  const f1 = Math.max(1, fr - bw / 2);
  const f2 = fr + bw / 2;
  const zMaxParallel = L / (C * R);

  // Series solution
  const Z = Math.hypot(R, Xnet);
  const thetaRad = Math.atan2(Xnet, R);
  const thetaDeg = thetaRad * (180 / Math.PI);
  const I = V / Z;
  const pf = Math.cos(thetaRad);
  const VR = I * R;
  const VL = I * XL;
  const VC = I * XC;
  const S = V * I;
  const P = S * Math.abs(pf);
  const Q = S * Math.sin(thetaRad);

  // Parallel admittance solution
  const G = 1 / R;
  const BL = 1 / XL;
  const BC = 1 / XC;
  const Bnet = BC - BL;
  const Y = Math.hypot(G, Bnet);
  const I_par = V * Y;
  const Z_par = 1 / Y;
  const I_R = V * G;
  const I_L = V * BL;
  const I_C = V * BC;

  const isResonant = Math.abs(f - fr) < Math.max(1.2, bw * 0.12);
  const stateLabel = isResonant
    ? 'Unity (Resonance)'
    : mode === 'parallel'
      ? (Bnet > 0 ? 'Leading (Cap.)' : 'Lagging (Ind.)')
      : (Xnet > 0 ? 'Lagging (Ind.)' : 'Leading (Cap.)');

  return {
    V, R, L, C, f, omega,
    XL, XC, Xnet,
    Z, thetaRad, thetaDeg, I, pf: Math.abs(pf),
    VR, VL, VC, P, Q, S,
    G, BL, BC, Bnet, Y, I_par, Z_par, I_R, I_L, I_C,
    fr, w0, qSeries, bw, f1, f2, zMaxParallel,
    isResonant, stateLabel,
  };
}
