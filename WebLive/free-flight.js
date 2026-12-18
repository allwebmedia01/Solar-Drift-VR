// Free flight: removes the invisible leash around Earth and speeds the ship up the farther it is from home,
// so you can fly out as far as you like (the solar-cruise mode in solar-flight.js uses its own values and takes over while active).
// Meteors keep coming at Earth while you are away. Disable with ?free=off.
if (new URLSearchParams(location.search).get('free') !== 'off') {
  let mul = 1;
  const prev = globalThis.__sdTick;
  globalThis.__sdTick = function (dt) {
    prev?.(dt); const A = globalThis.__solarDrift; if (!A?.game || globalThis.__sdExplore) return;
    if (A.game.state.mode !== 'play') { globalThis.__sdLeash = null; globalThis.__sdSpeedMul = 1; mul = 1; return; }
    const d = A.rig.position.distanceTo(A.center), want = Math.min(40, Math.max(1, 1 + (d - 45) / 10));
    mul += (want - mul) * Math.min(1, dt * 2); globalThis.__sdLeash = 1e9; globalThis.__sdSpeedMul = mul;
  };
}
