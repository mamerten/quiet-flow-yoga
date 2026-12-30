// Simple, original stick-figure illustrations for yoga poses and
// calisthenics exercises.
// Each is a self-contained inline SVG (viewBox 0 0 100 140), stroke=currentColor.
// A small shared set of "template" body shapes is reused across poses that look
// similar (this is a low-detail visual reference, not anatomical art).

const STROKE = 'stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const HEAD = (cx, cy, r = 8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
const LINE = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${STROKE}/>`;
const POLY = (pts) => `<polyline points="${pts}" ${STROKE}/>`;

// Everything that isn't the body: the floor, a wall, a chair, a pull-up bar, a
// mat outline. Drawn thinner and faded so it reads as scenery and the figure
// still reads as the subject.
const PROP = (d) =>
  `<path d="${d}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>`;

// A floor line. Worth more than it looks: it's the only thing that tells you a
// Jump Squat is airborne, a Calf Raise has its heels up, or a Bear Crawl's
// knees are hovering rather than down.
const GROUND = (x1, x2, y) => PROP(`M${x1} ${y} H${x2}`);

// The outline of a mat, for the figures drawn from directly overhead (the
// lying-down hip and core work). Without it a bird's-eye body reads as someone
// standing up and facing you.
const MAT = PROP('M14 8 H86 V136 H14 Z');

// A potato on the floor, for Touch the Potato: a small filled oval at the
// same faded weight as the other props, so the targets read as scenery the
// figure reaches for rather than as part of the body.
const POTATO = (cx, cy) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="4.5" ry="2.8" fill="currentColor" opacity="0.45"/>`;

// Tennis Ball to Toilet Paper Roll: a roll seen from above is a ring on the
// mat, drawn faded like the rest of the scenery at the two corners the balls
// are placed on, and a ball is a solid dot in the hand.
const ROLLS = '<circle cx="22" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="2" opacity="0.45"/>'
  + '<circle cx="78" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="2" opacity="0.45"/>';
const BALLS = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor"/>`;

// A towel held taut between two hands. Slightly thinner than a limb and hanging
// with a little slack, so it doesn't read as a third arm.
const TOWEL = (x1, y1, x2, y2, sag = 7) =>
  `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;

function svg(inner) {
  return `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${inner}</svg>`;
}

// Wraps 2-4 frames (each written the same way a single svg() call's inner
// content is) into one auto-cycling "flip book" for exercises that are a
// repeated motion rather than a held position — Jump Squat actually
// jumping, Push-Up going up and down, W-Slide sliding between its two
// named shapes. The cycling itself is pure CSS (see .figure-frames in
// style.css), so this needs no JS timer and nothing in app.js changes.
// `opts.fast` doubles the cycle speed (see .frames-fast in style.css). Used
// where the TEMPO is the exercise: Open the Gate and Standing Hip Opener are
// the same circle of the knee, one whipped and one deliberate, so drawing them
// at the same speed would make them the same picture.
function animatedFigure(frames, opts) {
  const fast = opts && opts.fast ? ' frames-fast' : '';
  return `<div class="figure-frames frames-${frames.length}${fast}">${frames.map(svg).join('')}</div>`;
}

// A stick figure built from named joints rather than free-floating line
// segments. Every figure drawn with it shares one anatomy — a head on a neck,
// arms hanging off shoulders, legs off a single hip — which is what keeps a
// pose legible at thumbnail size on a phone. Segments are drawn back to front
// (scenery, legs, torso, arms, head) so the head always sits on top.
//
//   head       [x, y]  centre of the head circle
//   headR      head radius (8 for front-on figures, 7 for side/overhead ones,
//              which are drawn slightly smaller so they read as further away)
//   neck       [x, y]  top of the spine; also the default arm origin
//   hip        [x, y]  pelvis; every leg starts here
//   shoulders  [[x,y],[x,y]] optional. Draws a shoulder bar and starts arms[0]
//              and arms[1] from its two ends — worth it for front-on figures,
//              where arms sprouting from a single neck point read as growing
//              out of the head. Omitted for side views, where you only see one
//              shoulder anyway.
//   arms       [[elbow, hand], ...]  0-2 entries; one is normal for side views
//   legs       [[knee, foot], ...]   0-2 entries
//   spineBow   optional curve on the torso instead of a straight line
//   prop       raw SVG for scenery, drawn behind everything
//   extra      raw SVG drawn last, on top (a tucked foot, a towel)
//
// Returns inner SVG content, not a finished <svg> — so the same call works
// standalone (wrapped in svg()) or as one frame of an animatedFigure().
// One limb segment, drawn as a filled tapered capsule rather than a stroked
// line: the outline of the two end circles plus their outer tangents. Chaining
// two of them (upper arm then forearm) joins seamlessly as long as they share
// the radius at the joint, so no separate joint dots are needed.
function BONE(x1, y1, x2, y2, r1, r2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  // Degenerate cases: zero length, or one end circle swallowing the other.
  if (d < 0.01 || Math.abs(r1 - r2) >= d) {
    const r = Math.max(r1, r2);
    return r1 >= r2 ? HEAD(x1, y1, r) : HEAD(x2, y2, r);
  }
  const ux = dx / d;
  const uy = dy / d;
  const sin = (r1 - r2) / d;
  const cos = Math.sqrt(1 - sin * sin);
  // Left-hand normal (in SVG's y-down space).
  const nx = -uy;
  const ny = ux;
  const p = (x, y, r, side) => [
    x + r * (side * nx * cos + ux * sin),
    y + r * (side * ny * cos + uy * sin),
  ];
  const [ax1, ay1] = p(x1, y1, r1, 1);
  const [bx1, by1] = p(x2, y2, r2, 1);
  const [ax2, ay2] = p(x1, y1, r1, -1);
  const [bx2, by2] = p(x2, y2, r2, -1);
  return `<path d="M${ax1} ${ay1} L${bx1} ${by1} A${r2} ${r2} 0 0 0 ${bx2} ${by2} `
    + `L${ax2} ${ay2} A${r1} ${r1} 0 0 0 ${ax1} ${ay1} Z" fill="currentColor"/>`;
}

// A curved bone (only the spine needs one — Cat-Cow's arch and round),
// approximated as a short chain of straight capsules sampled along a quadratic
// Bezier, with the radius tapering across the whole run.
function BONE_CURVED(x1, y1, x2, y2, r1, r2, bow, steps = 5) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + bow;
  const at = (t) => [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
  ];
  let out = '';
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const [sx, sy] = at(t0);
    const [ex, ey] = at(t1);
    out += BONE(sx, sy, ex, ey, r1 + (r2 - r1) * t0, r1 + (r2 - r1) * t1);
  }
  return out;
}

// Limb thicknesses, as capsule radii in viewBox units. Each segment tapers
// toward the far end and hands its end radius to the next segment, so the
// figure reads as a body that narrows toward the hands and feet instead of as
// uniform wire. Tuned by rendering the whole set and checking it still reads at
// thumbnail size — going much heavier closes the gaps in a deep squat.
const W = {
  torso: [5.6, 4.6],     // neck -> hip
  shoulder: 3.2,         // the shoulder bar
  upperArm: [3.2, 2.6],  // shoulder -> elbow
  forearm: [2.6, 2.0],   // elbow -> hand
  thigh: [4.2, 3.4],     // hip -> knee
  shin: [3.4, 2.4],      // knee -> foot
  neck: 2.6,             // neck -> head
  foot: [2.4, 1.8],      // ankle -> toe, for the two figures that draw one
};

function stick(spec) {
  const {
    head, neck, hip, shoulders = null, arms = [], legs = [],
    headR = 8, spineBow = 0, prop = '', extra = '',
  } = spec;
  let out = prop;
  legs.forEach(([knee, foot]) => {
    out += BONE(hip[0], hip[1], knee[0], knee[1], W.thigh[0], W.thigh[1]);
    out += BONE(knee[0], knee[1], foot[0], foot[1], W.shin[0], W.shin[1]);
  });
  out += spineBow
    ? BONE_CURVED(neck[0], neck[1], hip[0], hip[1], W.torso[0], W.torso[1], spineBow)
    : BONE(neck[0], neck[1], hip[0], hip[1], W.torso[0], W.torso[1]);
  if (shoulders) {
    out += BONE(shoulders[0][0], shoulders[0][1], shoulders[1][0], shoulders[1][1],
      W.shoulder, W.shoulder);
  }
  arms.forEach(([elbow, hand], i) => {
    const from = (shoulders && shoulders[i]) || neck;
    out += BONE(from[0], from[1], elbow[0], elbow[1], W.upperArm[0], W.upperArm[1]);
    out += BONE(elbow[0], elbow[1], hand[0], hand[1], W.forearm[0], W.forearm[1]);
  });
  out += BONE(neck[0], neck[1], head[0], head[1], W.neck, W.neck);
  out += HEAD(head[0], head[1], headR);
  if (extra) out += extra;
  return out;
}

// Shared bases. Several exercises differ only in what the arms are doing, and
// several flip books deliberately hold the lower body fixed across frames so
// the eye reads the one thing that actually moves.
// A hand resting on its fingertips: three spread fingers from the wrist down
// to a floor line at y = wrist + 6.
const FINGERTIPS = (x, y) => [-4.5, 0, 4.5]
  .map((dx) => BONE(x, y, x + dx, y + 5.5, 2, 1.6)).join('');
const STAND_FRONT = { head: [50, 17], neck: [50, 28], shoulders: [[38, 33], [62, 33]], hip: [50, 80] };
const LEGS_FRONT = [[[45, 106], [43, 133]], [[55, 106], [57, 133]]];
const LEGS_SIDE = [[[46, 106], [43, 133]], [[52, 106], [55, 133]]];
const FLOOR_STAND = GROUND(10, 90, 133);
// Seated 90/90 (Z-sit) legs, front view, shared by every 90/90 and Z-sit figure
// so they can't drift apart. The front knee comes toward you and its shin runs
// across the floor; the back thigh runs out to the SAME side with its shin
// tucked away behind it, which puts the front foot beside the back knee — the
// Z. An earlier drawing swept both legs off to one side in parallel, which is
// a side-saddle sit, not a 90/90. _L sits the legs to your left, _R mirrors.
const Z_SIT_HIP_L = [54, 104];
const Z_SIT_LEGS_L = [[[66, 116], [30, 124]], [[20, 104], [28, 98]]];
const Z_SIT_HIP_R = [46, 104];
const Z_SIT_LEGS_R = [[[34, 116], [70, 124]], [[80, 104], [72, 98]]];
const Z_SIT_FLOOR = GROUND(6, 94, 128);
// The bottom of a deep squat, up on the balls of both feet with the heels
// clear of the floor and the arms reaching forward to balance. Toe Squat Hold
// IS this position held; it's also the top of every Squatting Heel Raise rep,
// so the two share one definition rather than two that can drift apart.
const TOE_SQUAT = {
  head: [50, 67], headR: 7, neck: [54, 78], hip: [60, 114],
  arms: [[[38, 84], [20, 84]]],
  legs: [[[34, 100], [58, 124]]],
  prop: GROUND(8, 94, 132),
  extra: BONE(58, 124, 48, 132, W.foot[0], W.foot[1]),
};
// Kickboxing fighting stance. Every kickboxing figure starts from one of these
// two so the set reads as the same fighter: feet staggered with the lead foot
// forward, knees soft, fists up by the chin with the elbows tucked. The side
// view faces right, so punches and kicks travel toward the open side of the
// frame; the body sits left of centre to leave room for a full-reach arm or leg.
// The fists are placed clear of the head and torso on purpose: tucked in where
// a real guard sits, they vanish into the body at this size and the figure
// reads as someone with their arms hanging down.
const GUARD_SIDE = {
  head: [44, 20], headR: 7, neck: [42, 31], hip: [38, 80],
  legs: [[[48, 106], [52, 133]], [[30, 106], [20, 133]]],
  prop: FLOOR_STAND,
};
const GUARD_ARMS_SIDE = [[[50, 52], [60, 30]], [[46, 54], [54, 32]]];
const GUARD_FRONT = {
  head: [50, 17], neck: [50, 28], shoulders: [[38, 33], [62, 33]], hip: [50, 80],
  legs: [[[40, 106], [36, 133]], [[60, 106], [64, 133]]],
  prop: FLOOR_STAND,
};
const GUARD_ARMS_FRONT = [[[35, 50], [40, 24]], [[65, 50], [60, 24]]];
// Kick-through, side view on its own floor line (y 120). The plank it starts
// from; the lift, with one hand coming off toward the chest and the opposite
// leg folding under the body; and the finish - hips dropped low, one hand
// planted behind, the near knee up with that foot down, the kicking leg shot
// straight out and clear of the floor, and the free fist pulled in to the
// chest. The first drawing kept the hips high and set the kicking foot down by
// the hands, which reads as a down dog with a step forward. Shared by
// Kick-Through and Push-Up to Kick-Through so the two can't drift apart.
const KT_FLOOR = GROUND(6, 98, 120);
const KT_PLANK = {
  head: [16, 60], headR: 7, neck: [24, 66], hip: [58, 92],
  arms: [[[24, 92], [24, 118]], [[29, 92], [29, 118]]],
  legs: [[[76, 105], [92, 118]], [[72, 106], [87, 118]]],
  prop: KT_FLOOR,
};
// The lifted hand draws in under the chest with the elbow up and back, toward
// the hips. An elbow below the hand would be bending backwards.
const KT_LIFT = {
  head: [16, 62], headR: 7, neck: [24, 68], hip: [58, 94],
  arms: [[[24, 93], [24, 118]], [[42, 64], [36, 91]]],
  legs: [[[76, 106], [92, 118]], [[72, 112], [52, 114]]],
  prop: KT_FLOOR,
};
const KICK_THROUGH = {
  head: [26, 64], headR: 7, neck: [24, 76], hip: [50, 102],
  arms: [[[21, 97], [19, 118]], [[36, 92], [42, 78]]],
  legs: [[[72, 90], [80, 118]], [[73, 99], [96, 96]]],
  prop: KT_FLOOR,
};
// Plank: one straight diagonal from head to heels, held up by a vertical arm.
const PLANK = {
  head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
  arms: [[[24, 84], [24, 110]]], legs: [[[76, 97], [92, 110]]],
  prop: GROUND(8, 98, 112),
};

// A twisting crab, seen from the side. Two things a one-colour side view can't
// otherwise show: an arm passing in FRONT of the torso (drawn first in the card
// colour, a little fatter, so it keeps an outline) and the rotation itself (a
// curved arrow). The nose turning from up to down says the same about the head.
const OVER_ARM = (s, e, h) => {
  const arm = (grow) => BONE(s[0], s[1], e[0], e[1], W.upperArm[0] + grow, W.upperArm[1] + grow)
    + BONE(e[0], e[1], h[0], h[1], W.forearm[0] + grow, W.forearm[1] + grow);
  return arm(1.8).replace(/fill="currentColor"/g, 'fill="var(--card, #fff)"') + arm(0);
};
const NOSE = (x1, y1, x2, y2) => BONE(x1, y1, x2, y2, 3.4, 1.8);
const TURN_ARROW = '<path d="M60 56 Q46 32 24 44 M32 45 L24 44 L27.6 37" fill="none" stroke="currentColor"'
  + ' stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>';

window.FIGURES = {
  // ============================================================
  // Yoga figures (public/js/poses.js)
  //
  // These predate stick() above and are still written as hand-placed line
  // segments. Left alone deliberately: the Calisthenics rebuild had no reason
  // to churn the yoga set, and anything reused by both libraries now has a
  // separate calisthenics-side key so editing one can't disturb the other.
  // ============================================================

  // T1 — standing, arms relaxed at sides (Mountain)
  standingNeutral: svg(
    HEAD(50, 16) +
    LINE(50, 24, 50, 74) +
    LINE(38, 30, 62, 30) +
    LINE(38, 30, 34, 66) +
    LINE(62, 30, 66, 66) +
    LINE(50, 74, 40, 132) +
    LINE(50, 74, 60, 132)
  ),

  // T2 — standing, arms reaching overhead (Chair, sun reach)
  standingArmsUp: svg(
    HEAD(50, 16) +
    LINE(50, 24, 50, 74) +
    LINE(38, 30, 62, 30) +
    LINE(38, 30, 30, 10) +
    LINE(62, 30, 70, 10) +
    LINE(50, 74, 40, 132) +
    LINE(50, 74, 60, 132)
  ),

  // T3 — standing, wide stance, arms out to a T (Warrior II, Triangle, Side Angle)
  standingArmsOutT: svg(
    HEAD(50, 16) +
    LINE(50, 24, 50, 74) +
    LINE(38, 30, 62, 30) +
    LINE(38, 30, 10, 30) +
    LINE(62, 30, 90, 30) +
    POLY('50,74 30,105 15,132') +
    LINE(50, 74, 85, 132)
  ),

  // T4 — standing forward fold (Uttanasana)
  standingForwardFold: svg(
    HEAD(46, 112, 7) +
    LINE(50, 74, 48, 100) +
    LINE(40, 102, 56, 102) +
    LINE(40, 102, 35, 128) +
    LINE(56, 102, 58, 128) +
    LINE(50, 74, 40, 132) +
    LINE(50, 74, 60, 132)
  ),

  // T5 — tabletop, side view: hands AND knees, both "legs" roughly
  // vertical (Cat-Cow) — NOT a plank; see `plank` below for the
  // straight-line-off-the-floor shape.
  tabletop: svg(
    HEAD(18, 58, 7) +
    LINE(26, 60, 72, 58) +
    LINE(28, 62, 28, 98) +
    LINE(72, 58, 72, 98) +
    LINE(72, 98, 92, 96)
  ),

  // T6 — downward dog, side view, inverted V
  downdog: svg(
    HEAD(18, 88, 7) +
    LINE(55, 32, 20, 96) +
    LINE(55, 32, 92, 96)
  ),

  // T7 — lunge, front knee bent, arms overhead (Warrior I, Low Lunge)
  lungeArmsUp: svg(
    HEAD(50, 20) +
    LINE(50, 28, 50, 74) +
    LINE(50, 34, 38, 8) +
    LINE(50, 34, 62, 8) +
    POLY('50,74 35,100 30,132') +
    LINE(50, 74, 80, 130)
  ),

  // T8 — kneeling, sitting back on the heels with the torso folded all
  // the way forward and one arm stretched out along the floor (Child's
  // Pose) — a clear grounded base (hips down near the heels) with the
  // back arching up and over to a head that's close to the floor, rather
  // than a shape that reads as cut off partway through.
  kneelingFold: svg(
    LINE(25, 100, 15, 125) +
    LINE(25, 100, 35, 125) +
    LINE(25, 100, 55, 75) +
    LINE(55, 75, 68, 98) +
    HEAD(72, 100, 7) +
    LINE(55, 75, 92, 85)
  ),

  // T9 — seated, cross-legged (Easy Seat, Forward Fold, Twist, Cow Face)
  seatedNeutral: svg(
    HEAD(50, 30) +
    LINE(50, 38, 50, 80) +
    LINE(38, 42, 62, 42) +
    LINE(38, 42, 35, 70) +
    LINE(62, 42, 65, 70) +
    LINE(50, 80, 20, 95) +
    LINE(20, 95, 45, 100) +
    LINE(50, 80, 80, 95) +
    LINE(80, 95, 55, 100)
  ),

  // T10 — lying on back (Happy Baby, Bridge, Savasana)
  lyingBack: svg(
    HEAD(15, 70, 7) +
    LINE(22, 70, 70, 70) +
    LINE(22, 70, 15, 85) +
    LINE(70, 70, 75, 45) +
    LINE(75, 45, 85, 50)
  ),

  // T11 — lying on stomach, chest lifted (Cobra)
  lyingFront: svg(
    HEAD(25, 68, 7) +
    LINE(32, 72, 70, 90) +
    LINE(70, 90, 95, 92) +
    LINE(40, 75, 45, 90)
  ),

  // T12 — balancing on one leg, arms reaching up near the head (Tree,
  // Eagle, Warrior III). NOT used for the plain Single-Leg Balance Hold
  // test in Calisthenics — see balanceArmsOut below for that.
  balanceOneLeg: svg(
    HEAD(50, 18) +
    LINE(50, 26, 50, 74) +
    LINE(50, 32, 42, 10) +
    LINE(50, 32, 58, 10) +
    LINE(50, 74, 50, 132) +
    POLY('50,74 65,95 45,90')
  ),

  // T13 — wide stance, straight legs, torso tilted sideways, one arm
  // reaching down toward the front foot and one reaching straight up
  // (Triangle) — distinct from T3's upright, level "T" arms.
  triangleReach: svg(
    HEAD(24, 36, 7) +
    LINE(28, 43, 50, 72) +
    LINE(28, 43, 18, 95) +
    LINE(28, 43, 58, 8) +
    LINE(50, 72, 18, 132) +
    LINE(50, 72, 85, 128)
  ),

  // T14 — wide stance with a bent front knee, torso tilted sideways over
  // it, front arm reaching down and back arm reaching overhead in one
  // long diagonal line (Extended Side Angle) — distinct from both T3
  // (Warrior II's upright T arms) and T13 (Triangle's straight legs).
  sideAngleReach: svg(
    HEAD(22, 48, 7) +
    LINE(28, 55, 50, 74) +
    LINE(28, 55, 15, 96) +
    LINE(28, 55, 60, 14) +
    POLY('50,74 30,100 15,128') +
    LINE(50, 74, 88, 128)
  ),

  // ============================================================
  // Calisthenics figures (public/js/exercises.js)
  //
  // All built with stick() above. Three rules learned from the version
  // these replaced, where a lot of figures read as a pile of sticks:
  //
  //  1. Anything that folds, hinges, squats or planks is drawn from the
  //     SIDE. A forward fold seen head-on is just a blob.
  //  2. Anything whose whole point is what the legs do relative to each
  //     other while lying down (knee drops, wipers, 90/90, bicycle, frog)
  //     is drawn from OVERHEAD, on a mat outline so it doesn't read as
  //     standing up.
  //  3. If the exercise is a rep rather than a hold, it's a flip book, and
  //     the parts that don't move are held byte-identical across frames so
  //     the eye only tracks the thing that actually moves.
  // ============================================================

  // --- Standing, no equipment ---

  // C1 — side view, hips dropped below knee height with the arms reaching
  // forward as a counterweight (Deep Squat Hold). Side-on because the whole
  // point is squat DEPTH, which a front view can't show, and because "reach
  // your arms forward" is invisible head-on.
  // The hips sit low and stacked OVER the heels rather than behind them:
  // drawn behind, the figure reads as perched on an invisible stool.
  deepSquat: svg(stick({
    head: [58, 68], headR: 7, neck: [56, 80], hip: [52, 116],
    arms: [[[72, 88], [88, 88]]],
    legs: [[[84, 100], [58, 130]], [[78, 104], [52, 130]]],
    prop: GROUND(8, 96, 132),
  })),

  // C2 — side view, hands clasped behind the back and the arms lifted UP
  // and away, chest open (Reverse Hunchback). Side-on so "behind you" is
  // unambiguous. It once had a mirror, Hands-Behind-Back Pull-Down, with the
  // hands pulled down instead; that was dropped as too close to this one.
  armsBehindBackLift: svg(stick({
    head: [42, 18], headR: 7, neck: [48, 28], hip: [50, 80],
    arms: [[[61, 48], [78, 62]]],
    legs: LEGS_SIDE,
    prop: FLOOR_STAND,
  })),

  // C4 — 2-frame flip book: loaded crouch, then airborne with the knees
  // tucked and arms swung overhead (Jump Squat). The floor line is doing
  // the real work here — it's what makes the second frame read as "off the
  // ground" rather than just "shorter".
  jumpSquatFlow: animatedFigure([
    stick({
      head: [50, 34], neck: [50, 44], shoulders: [[39, 49], [61, 49]], hip: [50, 86],
      arms: [[[32, 62], [26, 80]], [[68, 62], [74, 80]]],
      legs: [[[32, 100], [28, 132]], [[68, 100], [72, 132]]],
      prop: GROUND(10, 90, 132),
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[39, 35], [61, 35]], hip: [50, 68],
      arms: [[[30, 22], [24, 8]], [[70, 22], [76, 8]]],
      legs: [[[38, 86], [44, 106]], [[62, 86], [56, 106]]],
      prop: GROUND(10, 90, 132),
    }),
  ]),

  // C5 — 2-frame flip book, side view: stepping back with the hips still
  // high, then the bottom of the lunge with the back knee low and the
  // front shin vertical (Reverse Lunge).
  reverseLungeFlow: animatedFigure([
    stick({
      head: [53, 20], headR: 7, neck: [48, 30], hip: [50, 78],
      arms: [[[56, 52], [52, 74]]],
      legs: [[[62, 104], [66, 133]], [[34, 106], [20, 133]]],
      prop: GROUND(8, 94, 133),
    }),
    stick({
      head: [53, 36], headR: 7, neck: [48, 46], hip: [50, 92],
      arms: [[[58, 66], [56, 88]]],
      legs: [[[72, 98], [74, 133]], [[30, 124], [16, 133]]],
      prop: GROUND(8, 94, 133),
    }),
  ]),

  // C7 — standing, one hand reaching across to the opposite collarbone
  // with the head tilted up and away over that shoulder (Collarbone
  // Look-Up). The neck line keeps the tilted head visibly attached, which
  // the previous version of this figure didn't.
  collarboneLookUp: svg(stick({
    head: [59, 18], neck: [50, 30], shoulders: [[38, 35], [62, 35]], hip: [50, 80],
    arms: [[[34, 54], [32, 74]], [[56, 48], [42, 40]]],
    legs: LEGS_FRONT,
    prop: FLOOR_STAND,
  })),

  // C8 — standing on one leg with the arms out level for control
  // (Single-Leg Balance Hold). The floor line is what makes the lifted
  // foot read as lifted.
  balanceArmsOut: svg(stick({
    ...STAND_FRONT,
    arms: [[[24, 33], [12, 32]], [[76, 33], [88, 32]]],
    legs: [[[50, 106], [50, 133]], [[68, 98], [80, 112]]],
    prop: FLOOR_STAND,
  })),

  // C9 — 3-frame flip book, side view: standing tall, hinging to
  // horizontal, then folded with the hands at the feet (Standing Toe
  // Touch). Legs stay straight throughout — that's the whole difference
  // from squatFoldFlow below, which bends them. Hips and legs are
  // identical across all three frames so only the torso moves.
  toeTouchFlow: animatedFigure([
    stick({
      head: [36, 18], headR: 7, neck: [40, 28], hip: [40, 80],
      arms: [[[44, 52], [46, 74]]],
      legs: [[[38, 106], [36, 133]], [[44, 106], [43, 133]]],
      prop: GROUND(8, 92, 133),
    }),
    stick({
      head: [83, 64], headR: 7, neck: [74, 70], hip: [40, 80],
      arms: [[[76, 86], [74, 102]]],
      legs: [[[38, 106], [36, 133]], [[44, 106], [43, 133]]],
      prop: GROUND(8, 92, 133),
    }),
    stick({
      head: [57, 122], headR: 7, neck: [52, 112], hip: [42, 80],
      arms: [[[56, 124], [50, 133]]],
      legs: [[[38, 106], [36, 133]], [[44, 106], [43, 133]]],
      prop: GROUND(8, 92, 133),
    }),
  ]),

  // C10 — 3-frame flip book, side view: standing, folded with the hands
  // planted and the legs straight, then the knees bending underneath into
  // a deep squat without the hands leaving the floor (Squat Fold).
  squatFoldFlow: animatedFigure([
    stick({
      head: [36, 18], headR: 7, neck: [40, 28], hip: [40, 80],
      arms: [[[44, 52], [46, 74]]],
      legs: [[[38, 106], [36, 133]], [[44, 106], [43, 133]]],
      prop: GROUND(8, 92, 133),
    }),
    stick({
      head: [57, 122], headR: 7, neck: [52, 112], hip: [42, 80],
      arms: [[[56, 124], [50, 133]]],
      legs: [[[38, 106], [36, 133]], [[44, 106], [43, 133]]],
      prop: GROUND(8, 92, 133),
    }),
    stick({
      head: [58, 68], headR: 7, neck: [50, 78], hip: [40, 108],
      arms: [[[60, 96], [64, 131]]],
      legs: [[[70, 100], [62, 132]], [[62, 104], [50, 132]]],
      prop: GROUND(8, 92, 133),
    }),
  ]),

  // C11 - 2-frame flip book: a wide squat held byte-identical across both
  // frames while the torso turns right around and one arm sweeps away behind
  // the body at shoulder height, the head following it (Squat and Twist). The
  // shoulder bar narrows as it turns, which is the only cue a front view can
  // give for rotation, and the arm goes BACK rather than up: reaching straight
  // up is Deep Squat Reach Upward, and the two have to look different.
  squatTwistFlow: animatedFigure([
    stick({
      head: [50, 62], neck: [50, 72], shoulders: [[40, 76], [60, 76]], hip: [50, 108],
      arms: [[[36, 94], [38, 114]], [[64, 94], [62, 114]]],
      legs: [[[26, 104], [30, 132]], [[74, 104], [70, 132]]],
      prop: GROUND(8, 92, 132),
    }),
    stick({
      head: [58, 62], neck: [50, 72], shoulders: [[46, 76], [62, 72]], hip: [50, 108],
      arms: [[[44, 92], [40, 106]], [[78, 68], [92, 66]]],
      legs: [[[26, 104], [30, 132]], [[74, 104], [70, 132]]],
      prop: GROUND(8, 92, 132),
    }),
  ]),

  // C12 — side view, up on the balls of the feet with a clear gap between
  // the heels and the floor line (Calf Raises). The range is too small to
  // animate meaningfully, so this shows the top position and lets the
  // floor line carry the "raised" part. `extra` draws the two feet, angled
  // down to toes still in contact.
  calfRaise: svg(stick({
    head: [46, 18], headR: 7, neck: [50, 28], hip: [50, 80],
    arms: [[[54, 52], [56, 74]]],
    legs: [[[46, 104], [45, 122]], [[52, 104], [51, 122]]],
    prop: GROUND(10, 90, 133),
    extra: BONE(45, 122, 34, 133, W.foot[0], W.foot[1])
      + BONE(51, 122, 40, 133, W.foot[0], W.foot[1]),
  })),

  // C13 — standing, one leg stepped behind AND across the other so the
  // shins cross, which is the only thing separating this from every other
  // lunge in the file (Curtsy Lunge).
  curtsyLunge: svg(stick({
    head: [50, 17], neck: [50, 28], shoulders: [[38, 33], [62, 33]], hip: [50, 78],
    arms: [[[36, 52], [32, 74]], [[64, 52], [68, 74]]],
    legs: [[[42, 104], [40, 133]], [[64, 102], [30, 130]]],
    prop: FLOOR_STAND,
  })),

  // --- Ground / mat ---

  // C14 - 2-frame flip book, front view: sitting cross-legged with the arms
  // folded, then standing straight up with the legs still crossed, hands never
  // near the floor (Cross-Legged Stand-Up).
  sitToStand: animatedFigure([
    stick({
      head: [50, 70], neck: [50, 81], shoulders: [[38, 85], [62, 85]], hip: [50, 118],
      arms: [[[35, 101], [58, 99]], [[65, 101], [42, 104]]],
      legs: [[[21, 122], [62, 130]], [[79, 122], [38, 130]]],
      prop: GROUND(8, 92, 133),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[34, 52], [58, 50]], [[66, 52], [42, 55]]],
      legs: [[[52, 106], [59, 133]], [[48, 106], [41, 133]]],
      prop: GROUND(8, 92, 133),
    }),
  ]),

  // C15 — side view, one straight diagonal from head to heels held up by a
  // vertical support arm, hand and foot both on the floor line (Plank
  // Hold). The base for most of the face-down work below.
  plank: svg(stick(PLANK)),

  // C116 - side view, the plank turned over: hands planted under the shoulders
  // with the fingers toward the feet, heels on the floor, and the body one
  // straight line from shoulders to heels with the chest to the ceiling
  // (Reverse Plank). From the side its outline is almost exactly PLANK's - a
  // straight diagonal on straight arms - so two things say which way up it is:
  // the foot points toes-up off the heel instead of resting on tucked toes,
  // and a small CHEST label sits over the side that faces up. It is the only
  // figure with a word in it; nothing else here needs one.
  reversePlank: svg(stick({
    head: [15, 76], headR: 7, neck: [24, 82], hip: [56, 100],
    arms: [[[23, 102], [22, 122]]],
    legs: [[[74, 110], [92, 120]]],
    prop: GROUND(6, 98, 124),
    extra: BONE(92, 120, 95, 110, W.foot[0], W.foot[1])
      + '<text x="46" y="79" text-anchor="middle" font-size="7" font-weight="700" '
      + 'letter-spacing="0.5" font-family="sans-serif" fill="currentColor" opacity="0.75">CHEST</text>',
  })),

  // C123 - 2-frame flip book, side view: sitting tall with the legs straight
  // out in front and the toes up, then folded forward from the hips with the
  // hands at the toes (Seated Toe Touch). The floor-sitting twin of
  // toeTouchFlow. Hips, legs and feet are pinned so only the torso travels,
  // and the feet are drawn toes-up because that is what the hands reach for.
  seatedToeTouchFlow: animatedFigure([
    stick({
      head: [32, 60], headR: 7, neck: [30, 71], hip: [28, 114],
      arms: [[[38, 92], [50, 108]]],
      legs: [[[54, 116], [80, 118]]],
      prop: GROUND(6, 96, 124),
      extra: BONE(80, 118, 82, 107, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [72, 84], headR: 7, neck: [62, 89], hip: [28, 114],
      arms: [[[68, 108], [82, 106]]],
      legs: [[[54, 116], [80, 118]]],
      prop: GROUND(6, 96, 124),
      extra: BONE(80, 118, 82, 107, W.foot[0], W.foot[1]),
    }),
  ]),

  // C124 - 2-frame flip book, side view: kneeling with the hips up, the torso
  // leaned well forward and the fingertips on the shoulders, elbows level;
  // then the upper body turned so one elbow points up and back and the other
  // down toward the floor (Kneeling Lean and Rotate). Knees, feet and hips
  // are pinned - the legs are kneelingHipHingeFlow's - so the lean is held and
  // only the shoulders turn. Hands on the shoulders make each arm a short
  // folded lever; with the elbows level they point at and away from the
  // viewer and nearly vanish, which is why frame one's arms are small, and
  // turned they swing into view as one diagonal line through the shoulder.
  // Read against kneelingThoracicRotationFlow: that one sits back on the
  // heels with the hands behind the head; here the hips stay high.
  kneelingLeanRotateFlow: animatedFigure([
    stick({
      head: [14, 66], headR: 7, neck: [22, 72], hip: [50, 94],
      arms: [[[30, 86], [24, 74]], [[20, 88], [22, 74]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [15, 63], headR: 7, neck: [22, 72], hip: [50, 94],
      arms: [[[34, 52], [25, 68]], [[12, 92], [20, 76]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
  ]),

  // C127 - 2-frame flip book seen from directly overhead, face down on a mat,
  // fingers laced behind the head holding a tennis ball in each hand; the left
  // elbow swung up and out toward the corner with the chest turned open, then
  // the right (Prone Elbow Rotation). Both frames lift an elbow - the move is
  // the alternation - and the other elbow rests wide on the floor. The lifted
  // side's shoulder moves up toward the head and the far shoulder drops back,
  // which is the one cue overhead can give for a turning chest. The first
  // drawing had a neutral frame and put the lifted elbow across the face.
  proneElbowRotationFlow: animatedFigure([
    stick({
      head: [50, 26], neck: [50, 36], shoulders: [[41, 40], [64, 44]], hip: [50, 94],
      arms: [[[22, 16], [46, 22]], [[78, 40], [54, 22]]],
      legs: [[[44, 114], [42, 134]], [[56, 114], [58, 134]]],
      prop: MAT,
      extra: '<circle cx="46" cy="21" r="3" fill="currentColor"/><circle cx="54" cy="21" r="3" fill="currentColor"/>',
    }),
    stick({
      head: [50, 26], neck: [50, 36], shoulders: [[36, 44], [59, 40]], hip: [50, 94],
      arms: [[[22, 40], [46, 22]], [[78, 16], [54, 22]]],
      legs: [[[44, 114], [42, 134]], [[56, 114], [58, 134]]],
      prop: MAT,
      extra: '<circle cx="46" cy="21" r="3" fill="currentColor"/><circle cx="54" cy="21" r="3" fill="currentColor"/>',
    }),
  ]),

  // C128 - 3-frame flip book seen from directly overhead, face down: both arms
  // reaching out in front to the 11:00 and 1:00 corners, where a toilet paper
  // roll waits under each tennis ball; then both swept out wide to a T; then
  // both brought back to the lower back (Tennis Ball to Toilet Paper Roll).
  // BOTH arms move every frame - an earlier drawing moved one arm at a time,
  // which isn't the exercise. The rolls are drawn as faded rings, the balls
  // as solid dots in the hands.
  tennisBallRollFlow: animatedFigure([
    stick({
      head: [50, 28], neck: [50, 38], shoulders: [[38, 42], [62, 42]], hip: [50, 94],
      arms: [[[29, 28], [22, 13]], [[71, 28], [78, 13]]],
      legs: [[[44, 114], [42, 134]], [[56, 114], [58, 134]]],
      prop: MAT + ROLLS,
      extra: BALLS(22, 13) + BALLS(78, 13),
    }),
    stick({
      head: [50, 28], neck: [50, 38], shoulders: [[38, 42], [62, 42]], hip: [50, 94],
      arms: [[[23, 42], [8, 42]], [[77, 42], [92, 42]]],
      legs: [[[44, 114], [42, 134]], [[56, 114], [58, 134]]],
      prop: MAT + ROLLS,
      extra: BALLS(8, 42) + BALLS(92, 42),
    }),
    stick({
      head: [50, 28], neck: [50, 38], shoulders: [[38, 42], [62, 42]], hip: [50, 94],
      arms: [[[28, 62], [43, 76]], [[72, 62], [57, 76]]],
      legs: [[[44, 114], [42, 134]], [[56, 114], [58, 134]]],
      prop: MAT + ROLLS,
      extra: BALLS(43, 76) + BALLS(57, 76),
    }),
  ]),

  // C129 - 2-frame flip book seen from directly overhead, face down: hands
  // flat on the floor beside the head, elbows out, and the head tipped toward
  // one shoulder, then the other (Prone Neck Release). The hands and shoulders
  // are pinned; only the head and neck move. The head sits close enough to the
  // neck point that the two overlap, so it reads as attached to the body - an
  // earlier drawing floated it off to the side of the shoulders.
  proneNeckReleaseFlow: animatedFigure([
    stick({
      head: [41, 28], neck: [48, 36], shoulders: [[36, 41], [64, 41]], hip: [50, 92],
      arms: [[[20, 50], [33, 36]], [[80, 50], [67, 36]]],
      legs: [[[44, 112], [42, 132]], [[56, 112], [58, 132]]],
      prop: MAT,
    }),
    stick({
      head: [59, 28], neck: [52, 36], shoulders: [[36, 41], [64, 41]], hip: [50, 92],
      arms: [[[20, 50], [33, 36]], [[80, 50], [67, 36]]],
      legs: [[[44, 112], [42, 132]], [[56, 112], [58, 132]]],
      prop: MAT,
    }),
  ]),

  // C130 - 2-frame flip book seen from the front, in a one-arm side plank: one
  // straight arm planted, the body turned sideways with the hips held high and
  // the bottom leg out wide; the top foot swung back behind the bottom knee,
  // then forward in front of it to tap the floor (Side Plank with Leg Shift).
  // The planted hand, hips and bottom leg are pinned, so the picture is the top
  // foot alone: higher and away is behind the knee, low and toward the viewer
  // is in front of it. Hips stay up in both frames - that is the exercise. The
  // planted arm is kept about as long as the torso: the first drawing ran it
  // far longer, which made the figure read as perched on stilts.
  sidePlankLegShiftFlow: animatedFigure([
    stick({
      head: [30, 52], headR: 7, neck: [32, 66], hip: [56, 86],
      arms: [[[25, 88], [19, 110]], [[44, 76], [40, 92]]],
      legs: [[[76, 98], [94, 110]], [[78, 80], [92, 70]]],
      prop: GROUND(6, 98, 112),
    }),
    stick({
      head: [30, 52], headR: 7, neck: [32, 66], hip: [56, 86],
      arms: [[[25, 88], [19, 110]], [[44, 76], [40, 92]]],
      legs: [[[76, 98], [94, 110]], [[68, 98], [54, 110]]],
      prop: GROUND(6, 98, 112),
    }),
  ]),

  // C132 - side view, the side plank on a straight arm: one hand planted under
  // the shoulder, the body one straight line to the feet, the top arm reaching
  // for the ceiling (Side Plank Hold, Hand). The same body line as sidePlank
  // above; the only change is the bottom arm, straight down instead of lying
  // along the floor, which is what makes it the harder one.
  sidePlankHand: svg(stick({
    head: [18, 48], headR: 7, neck: [26, 54], hip: [62, 88],
    arms: [[[25, 86], [24, 120]], [[30, 36], [34, 16]]],
    legs: [[[78, 102], [94, 120]]],
    prop: GROUND(6, 96, 124),
  })),

  // C133 - 2-frame flip book, side view: kneeling tall with the tops of the feet
  // flat on the floor (soles up), arms crossed over the chest; then the whole
  // body leaned back in one straight line from the knees (Reverse Nordic Curl).
  // Shins and feet are pinned and kneelingHipHingeFlow's - the two are meant to
  // read as relatives, but here the hips do NOT fold: knee, hip and shoulder
  // stay on one line, which is the point. Crossed arms are drawn as one short
  // bar across the front of the chest.
  reverseNordicCurlFlow: animatedFigure([
    stick({
      head: [44, 40], headR: 7, neck: [45, 52], hip: [44, 92],
      arms: [[[38, 66], [47, 60]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [86, 56], headR: 7, neck: [77, 64], hip: [56, 97],
      arms: [[[71, 77], [80, 71]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
  ]),

  // C134 - 2-frame flip book, side view: the crab hold with both feet planted
  // and the hips pressed up level with the knees, then one leg lifted with the
  // knee bent and the foot raised while the hips stay exactly where they were
  // (Crab Hold, Leg Lift). Both frames share the hold's body - head, shoulders,
  // hands and hips are identical - so the lifted leg is the only thing that
  // moves, and the level hips are the point of the exercise. The second leg is
  // drawn planted in both frames, a little forward of the first, so it reads as
  // a pair of feet rather than one. The lifted knee bends the way a knee does:
  // the shin folds back from the thigh and the foot hangs below the knee. The
  // first drawing had the foot higher than the knee, which is the joint bending
  // backward.
  crabLegLiftFlow: animatedFigure([
    stick({
      head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
      arms: [[[24, 102], [22, 122]], [[31, 100], [29, 122]]],
      legs: [[[86, 84], [88, 122]], [[82, 86], [80, 122]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
      arms: [[[24, 102], [22, 122]], [[31, 100], [29, 122]]],
      legs: [[[86, 84], [88, 122]], [[82, 66], [92, 86]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C135 - 3-frame flip book, side view: a beast - hands and feet down, knees
  // bent and hovering, hips high; then one hand lifted toward the chest and the
  // opposite leg swung in under the body; then the kick-through finish
  // (Kick-Through from Beast). The finish is the shared KICK_THROUGH frame, so
  // it is the same end position as the plank version; only the way in differs.
  kickThroughBeastFlow: animatedFigure([
    stick({
      head: [16, 58], headR: 7, neck: [24, 64], hip: [64, 64],
      arms: [[[24, 92], [24, 118]], [[29, 92], [29, 118]]],
      legs: [[[74, 96], [80, 118]], [[68, 98], [72, 118]]],
      prop: KT_FLOOR,
    }),
    stick({
      head: [20, 68], headR: 7, neck: [28, 74], hip: [60, 82],
      arms: [[[26, 96], [24, 118]], [[46, 61], [40, 89]]],
      legs: [[[76, 100], [82, 118]], [[48, 100], [34, 110]]],
      prop: KT_FLOOR,
    }),
    stick(KICK_THROUGH),
  ]),

  // C136 - 3-frame flip book, side view: a beast with the hands down and the
  // hips high; then one foot stepped up wide beside the hands in a low lunge with
  // the other leg trailing; then standing all the way up with the arms hanging
  // (Side Mountain Climber to Stand). The photos it comes from are three-quarter
  // views, so the "wide" in the step is carried by the foot landing beside the
  // hands rather than behind them, which is what a side view can show. One floor
  // line (y 132) runs through all three frames, since the standing frame is much
  // taller than the other two and a floor that moved would read as a hop.
  sideMountainClimberStandFlow: animatedFigure([
    stick({
      head: [18, 70], headR: 7, neck: [26, 76], hip: [68, 76],
      arms: [[[26, 106], [26, 131]], [[31, 106], [31, 131]]],
      legs: [[[78, 110], [84, 131]], [[72, 112], [76, 131]]],
      prop: GROUND(6, 100, 132),
    }),
    stick({
      head: [26, 72], headR: 7, neck: [34, 80], hip: [62, 104],
      arms: [[[32, 108], [30, 131]], [[37, 108], [35, 131]]],
      legs: [[[42, 110], [38, 131]], [[82, 118], [100, 130]]],
      prop: GROUND(6, 100, 132),
    }),
    stick({
      head: [48, 24], headR: 7, neck: [46, 35], hip: [46, 84],
      arms: [[[50, 60], [52, 82]]],
      legs: [[[47, 108], [45, 132]], [[52, 108], [54, 132]]],
      prop: GROUND(6, 100, 132),
    }),
  ]),

  // C138 - 2-frame flip book, side view: the crab hold, then one knee drawn up
  // toward the chest with the opposite hand come off the floor to touch it (Crab
  // Leg Lift and Knee Touch). The hold's body is pinned, as in crabLegLiftFlow;
  // the knee is pulled in closer than there so the hand can reach it, and the
  // shin folds back and down from it, the way a knee bends. Compare Crab Toe
  // Touch, where the reach is to the foot.
  crabLegLiftKneeTouchFlow: animatedFigure([
    stick({
      head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
      arms: [[[24, 102], [22, 122]], [[31, 100], [29, 122]]],
      legs: [[[86, 84], [88, 122]], [[82, 86], [80, 122]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
      arms: [[[24, 102], [22, 122]], [[48, 66], [72, 62]]],
      legs: [[[86, 84], [88, 122]], [[74, 62], [80, 84]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C139 - 3-frame flip book, side view, on crabReachFlow's body: the crab hold,
  // then one hand and the opposite foot lifted with the chest opened and the
  // lifted arm swept up and across, the knee bent the right way with the foot
  // hanging below it (Crab to Twist). The twist is carried by OVER_ARM and TURN_ARROW. It sits with Crab Reach and Crab Toe Touch
  // and is drawn like them. The first version was drawn from overhead, where the
  // shoulder bar turned and the arm crossed the chest, and it read as a figure
  // with a hand on its head; a side crab is how the rest of the family is drawn
  // and how it is recognised.
  crabTwistFlow: animatedFigure([
    stick({
      head: [22, 68], headR: 7, neck: [30, 78], hip: [62, 82],
      arms: [[[26, 100], [24, 122]], [[34, 100], [32, 122]]],
      legs: [[[86, 84], [88, 122]], [[81, 86], [79, 122]]],
      prop: GROUND(6, 96, 124),
      extra: NOSE(27, 67, 31.5, 66),
    }),
    stick({
      head: [22, 66], headR: 7, neck: [31, 77], shoulders: [[29, 86], [35, 69]], hip: [62, 80],
      arms: [[[25, 104], [24, 122]]],
      legs: [[[86, 80], [88, 122]], [[80, 62], [90, 82]]],
      prop: GROUND(6, 96, 124) + TURN_ARROW,
      extra: NOSE(18, 66, 13.5, 67) + OVER_ARM([35, 69], [50, 54], [36, 42]),
    }),
    stick({
      head: [23, 66], headR: 7, neck: [31, 77], shoulders: [[29, 86], [35, 69]], hip: [62, 80],
      arms: [[[25, 104], [24, 122]]],
      legs: [[[86, 80], [88, 122]], [[80, 62], [90, 82]]],
      prop: GROUND(6, 96, 124) + TURN_ARROW,
      extra: NOSE(20, 70, 16.5, 74.5) + OVER_ARM([35, 69], [46, 90], [22, 102]),
    }),
  ]),

  // C140 - 2-frame flip book, side view: sitting tall with the legs straight out
  // and the arms folded at the chest; then the whole body lifted a touch and
  // moved forward along the floor (Butt Walk). A butt walk is a hip-to-hip
  // shuffle, and the twist that drives it is a left-right motion a side view
  // cannot show, so what is drawn is what a side view can: the same body,
  // moved forward with the hips just clear of the floor. The legs, torso and
  // arms move as one piece (same shapes in both frames, shifted 8 right and 4
  // up) so it reads as a step and not as a change of pose. Same body as
  // seatedToeTouchFlow, which also has the toes drawn up.
  buttWalkFlow: animatedFigure([
    stick({
      head: [30, 58], headR: 7, neck: [30, 70], hip: [28, 114],
      arms: [[[38, 90], [46, 74]]],
      legs: [[[54, 116], [80, 118]]],
      prop: GROUND(6, 96, 124),
      extra: BONE(80, 118, 82, 107, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [38, 54], headR: 7, neck: [38, 66], hip: [36, 110],
      arms: [[[46, 86], [54, 70]]],
      legs: [[[62, 114], [88, 118]]],
      prop: GROUND(6, 96, 124),
      extra: BONE(88, 118, 90, 107, W.foot[0], W.foot[1]),
    }),
  ]),

  // C141 - 3-frame flip book, side view on the plank base: plank, down to the
  // bottom of the push-up, then back up with one knee driven forward under the
  // chest (Push-Up Knee Forward). Frames one and two are pushUpFlow's own, so
  // the push-up half reads identically; in frame three both hands and the back
  // foot stay planted and only the knee moves. The lifted leg is the mountain
  // climber's: thigh forward, shin hanging below the knee, which is the way a
  // knee bends. Compare Push-Up Lunge Reach, where the foot comes all the way
  // up beside the hand and that hand lifts as well, and Spiderman Push-Ups,
  // where the knee goes out to the elbow at the bottom of the rep.
  pushUpKneeForwardFlow: animatedFigure([
    stick(PLANK),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]]],
      legs: [[[76, 97], [92, 110]], [[40, 78], [36, 96]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C142 - 4-frame flip book, side view on the plank base: plank, down to the
  // bottom of the push-up, back up to the plank, then the hips pushed back
  // toward the heels with the arms still straight and the head dropped between
  // them (Push-Up Hips Back, "Mike Tyson"). The first three frames are
  // pushUpFlow's own, so the push-up half reads identically; the order is the
  // exercise (down, up, THEN back), which is why the plank appears twice. In the
  // last frame the hands and toes stay where they were. The arm is as long as in
  // the plank (shoulder to hand 52), so the shoulders slide back and up as the
  // hips go, and the knee is solved so both leg bones keep their length: it ends
  // low, just above the floor. Compare Pike Push-Ups, where the hips go UP.
  pushUpHipsBackFlow: animatedFigure([
    stick(PLANK),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick(PLANK),
    stick({
      head: [27, 52], headR: 7, neck: [36, 60], hip: [70, 86],
      arms: [[[30, 85], [24, 110]]],
      legs: [[[72, 107], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C143 - 4-frame flip book seen from overhead, on twoLegSweepFlow's body:
  // the knees pulled in over the belly, then the legs straight out angled 45
  // degrees to one side, in again, then out to the other side (Leg In and Out
  // and Rotate). Overhead for the same reason as the sweeps: the 45 degree
  // shift is the point of the exercise and a side view flattens it. "In" shows
  // as short stubs over the belly (a tucked leg seen from above is nearly end
  // on) and "out" as the long leg line, which is also how far each leg reaches.
  // Torso, arms and hips are pinned; only the legs move.
  legInOutRotateFlow: animatedFigure([
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[43, 66], [44, 86]], [[57, 66], [56, 86]]],
      prop: MAT,
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[34, 94], [18, 110]], [[38, 97], [22, 114]]],
      prop: MAT,
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[43, 66], [44, 86]], [[57, 66], [56, 86]]],
      prop: MAT,
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[66, 94], [82, 110]], [[62, 97], [78, 114]]],
      prop: MAT,
    }),
  ]),

  // C144 - 3-frame flip book, side view: a push-up position; then one knee driven
  // far forward, in toward the hands, with the opposite hand lifted as the body
  // opens; then the other leg kicked straight through underneath to the finish
  // (Forward Kick-Through). The finish is the shared KICK_THROUGH frame, so it is
  // the same end position as the other kick-throughs: the difference is the way
  // in. There the foot that kicks through is the one lifted off the back; here
  // one leg steps up first and stays bent, and the OTHER leg is what kicks
  // through, forward. The far leg's shin hangs below the knee, the way a knee
  // bends. The upper body in frame two is KT_LIFT's.
  forwardKickThroughFlow: animatedFigure([
    stick(KT_PLANK),
    stick({
      head: [16, 62], headR: 7, neck: [24, 68], hip: [58, 94],
      arms: [[[24, 93], [24, 118]], [[42, 64], [36, 91]]],
      legs: [[[76, 106], [92, 118]], [[36, 98], [44, 116]]],
      prop: KT_FLOOR,
    }),
    stick(KICK_THROUGH),
  ]),

  // C145 - 3-frame flip book, side view on the plank base: plank, down to the
  // bottom of the push-up, then dropped onto the forearms (Russian Push-Up). The
  // first two frames are pushUpFlow's own; the third is a forearm plank - elbows
  // on the floor under the shoulders, forearms lying forward, body lower than
  // at the bottom of the push-up - and the loop back to frame one is the press
  // up to the hands. Both arms drop onto the forearms together and press back up
  // together, so a side view shows it honestly: the three heights (hands up,
  // chest low, forearms) are the whole movement. In the forearm frame the body
  // has shifted back and the toes with it, which is how the elbows find the floor.
  russianPushUpFlow: animatedFigure([
    stick(Object.assign({}, PLANK, { prop: GROUND(8, 100, 112) })),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 100, 112),
    }),
    stick({
      head: [15, 80], headR: 7, neck: [23, 86], hip: [63, 100],
      arms: [[[23, 110], [7, 110]]],
      legs: [[[81, 105], [97, 111]]],
      prop: GROUND(8, 100, 112),
    }),
  ]),

  // C146 - single frame, side view: a long plank. The hands are walked well out
  // in front of the head, arms straight, and the body is one low diagonal from
  // the head between the arms to the heels (Extended Plank). It is a hold, so
  // one frame. A real body is longer than the frame is wide once the arms reach
  // forward, so the limbs are drawn about 15% short of plankFlow's to fit; the
  // hands, shoulders, hips and heels keep their true order and the same floor.
  extendedPlank: svg(stick({
    head: [23, 70], headR: 7, neck: [32, 76], hip: [62, 96],
    arms: [[[18, 93], [4, 110]]],
    legs: [[[79, 103], [96, 110]]],
    prop: GROUND(2, 100, 112),
  })),

  // C147 - 2-frame flip book, side view facing right, at running speed: one knee
  // driven up to hip height on the ball of the other foot, then the mid-stride
  // change with both feet off the floor (High Knees). Drawn from the side so it
  // does not read as A-Skips, which is the same knee seen from the front.
  highKneesFlow: animatedFigure([
    stick({
      head: [50, 16], headR: 7, neck: [48, 28], hip: [46, 76],
      arms: [[[36, 46], [46, 58]], [[62, 44], [70, 28]]],
      legs: [[[46, 101], [44, 125]], [[72, 74], [68, 101]]],
      prop: FLOOR_STAND,
      extra: BONE(44, 125, 51, 132, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [50, 11], headR: 7, neck: [48, 23], hip: [46, 71],
      arms: [[[46, 46], [58, 54]], [[50, 44], [62, 48]]],
      legs: [[[58, 92], [42, 106]], [[50, 96], [38, 116]]],
      prop: FLOOR_STAND,
    }),
  ], { fast: true }),

  // C148 - 2-frame flip book, front view, fast: feet together with the arms by
  // the sides, then feet jumped wide with the arms overhead (Jumping Jacks).
  jumpingJackFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[33, 56], [31, 80]], [[67, 56], [69, 80]]],
      legs: [[[47, 106], [46, 133]], [[53, 106], [54, 133]]],
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[24, 16], [40, 3]], [[76, 16], [60, 3]]],
      legs: [[[35, 104], [22, 130]], [[65, 104], [78, 130]]],
      prop: FLOOR_STAND,
    }),
  ], { fast: true }),

  // C149 - 3-frame flip book, side view: the long plank (extendedPlank's own
  // shape), the feet walked in with the hands still out, then one leg kicked
  // through to the side with the hips sat low on one hand (Extended Plank to
  // Side Kick).
  extendedPlankSideKickFlow: animatedFigure([
    stick({
      head: [23, 70], headR: 7, neck: [32, 76], hip: [62, 96],
      arms: [[[18, 93], [4, 110]]],
      legs: [[[79, 103], [96, 110]]],
      prop: GROUND(2, 100, 112),
    }),
    stick({
      head: [23, 68], headR: 7, neck: [32, 74], hip: [58, 78],
      arms: [[[19, 92], [6, 110]]],
      legs: [[[52, 106], [76, 110]], [[46, 103], [68, 110]]],
      prop: GROUND(2, 100, 112),
    }),
    stick({
      head: [26, 56], headR: 7, neck: [24, 68], hip: [50, 94],
      arms: [[[21, 89], [19, 110]], [[36, 84], [42, 70]]],
      legs: [[[72, 82], [80, 110]], [[73, 91], [96, 88]]],
      prop: GROUND(2, 100, 112),
    }),
  ]),

  // C150 - 2-frame flip book, side view on the plank base: a push-up with one
  // foot planted up beside the hands, at the top and then with the chest down
  // and that knee out by the elbow (Lizard Push-Up).
  lizardPushUpFlow: animatedFigure([
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]]],
      legs: [[[76, 97], [92, 110]], [[35, 78], [42, 110]]],
      prop: GROUND(8, 100, 112),
    }),
    stick({
      head: [16, 80], headR: 7, neck: [24, 86], hip: [58, 98],
      arms: [[[40, 88], [24, 110]]],
      legs: [[[76, 104], [92, 110]], [[38, 74], [44, 110]]],
      prop: GROUND(8, 100, 112),
    }),
  ]),

  // C151 - 2-frame flip book, seen from the front: side-lying on the forearm
  // and the bottom knee with the hips held up, the top leg lying along the
  // bottom one, then lifted with the knee bent (Elevated Clamshell). Only the
  // top leg moves.
  elevatedClamshellFlow: animatedFigure([
    stick({
      head: [18, 58], headR: 7, neck: [27, 68], hip: [52, 86],
      arms: [[[25, 112], [8, 112]], [[42, 68], [50, 84]]],
      legs: [[[66, 112], [92, 108]], [[72, 96], [94, 96]]],
      prop: GROUND(4, 98, 116),
    }),
    stick({
      head: [18, 58], headR: 7, neck: [27, 68], hip: [52, 86],
      arms: [[[25, 112], [8, 112]], [[42, 68], [50, 84]]],
      legs: [[[66, 112], [92, 108]], [[72, 56], [94, 68]]],
      prop: GROUND(4, 98, 116),
    }),
  ]),

  // C152 - 2-frame flip book, seen from the front: the same side plank on the
  // forearm with BOTH knees down, the top arm straight up, then swept over the
  // head in a long curve (Rib Cage Expansion).
  ribCageExpansionFlow: animatedFigure([
    stick({
      head: [20, 62], headR: 7, neck: [29, 72], hip: [54, 92],
      arms: [[[27, 112], [10, 112]], [[31, 48], [32, 24]]],
      legs: [[[68, 112], [94, 106]], [[70, 106], [92, 98]]],
      prop: GROUND(4, 98, 116),
    }),
    stick({
      head: [20, 66], headR: 7, neck: [30, 72], hip: [54, 86],
      arms: [[[27, 112], [10, 112]], [[24, 46], [4, 48]]],
      legs: [[[68, 112], [94, 106]], [[70, 106], [92, 98]]],
      prop: GROUND(4, 98, 116),
    }),
  ]),

  // C153 - 2-frame flip book, side view facing right: a half-kneeling lunge
  // with the hips pressed forward and the hands on the front knee, then rocked
  // back over the rear heel with the front leg straight, toes up, and the chest
  // folded over it (Kneeling Rock-Back). The back knee and foot never
  // move.
  kneelingRockBackFlow: animatedFigure([
    stick({
      head: [50, 40], headR: 7, neck: [49, 52], hip: [46, 94],
      arms: [[[60, 74], [72, 90]]],
      legs: [[[34, 122], [10, 122]], [[74, 92], [76, 122]]],
      prop: GROUND(4, 98, 126),
    }),
    stick({
      head: [57, 70], headR: 7, neck: [47, 76], hip: [26, 102],
      arms: [[[55, 98], [62, 121]]],
      legs: [[[34, 122], [10, 122]], [[58, 112], [89, 121]]],
      prop: GROUND(4, 98, 126),
      extra: BONE(89, 121, 93, 111, W.foot[0], W.foot[1]),
    }),
  ]),

  // C161 - 2-frame flip book: kneeling with one leg straight out in front,
  // heel down. First the chest turned open, one hand on the floor behind and
  // the other arm across to the opposite shoulder, then folded forward over the
  // straight leg with both hands down (Half Split Twist). The legs never move.
  // Frame one shows both shoulders, which is what reads as the twist.
  halfSplitTwistFlow: animatedFigure([
    stick({
      head: [60, 42], headR: 7, neck: [61, 54], shoulders: [[50, 60], [72, 58]], hip: [54, 95],
      arms: [[[45, 82], [69, 63]], [[80, 87], [83, 118]]],
      legs: [[[62, 119], [89, 119]], [[32, 107], [10, 119]]],
      prop: GROUND(2, 98, 123),
      extra: BONE(10, 119, 7, 109, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [23, 66], headR: 7, neck: [31, 72], hip: [54, 95],
      arms: [[[30, 96], [25, 119]], [[38, 96], [36, 119]]],
      legs: [[[62, 119], [89, 119]], [[32, 107], [10, 119]]],
      prop: GROUND(2, 98, 123),
      extra: BONE(10, 119, 7, 109, W.foot[0], W.foot[1]),
    }),
  ]),

  // C154 - 3-frame flip book, front view, one hand on a wall: the free leg
  // lifted with the thigh pointing straight ahead and the shin hanging, then
  // swung open to the side, then the free hand on the inside of that knee
  // pressing it further open (Standing Butterfly Stretch). The hand stays off
  // the leg until the last frame, since the leg lifts on its own.
  standingButterflyFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[22, 46], [9, 46]], [[72, 54], [68, 76]]],
      legs: [[[47, 106], [45, 133]], [[58, 82], [59, 110]]],
      prop: PROP('M6 14 V133') + GROUND(6, 94, 133),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[22, 46], [9, 46]], [[72, 54], [68, 76]]],
      legs: [[[47, 106], [45, 133]], [[78, 84], [66, 104]]],
      prop: PROP('M6 14 V133') + GROUND(6, 94, 133),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[22, 46], [9, 46]], [[72, 56], [80, 76]]],
      legs: [[[47, 106], [45, 133]], [[90, 74], [72, 90]]],
      prop: PROP('M6 14 V133') + GROUND(6, 94, 133),
    }),
  ]),

  // C155 - 2-frame flip book, front view on the shared Z_SIT legs: sitting in
  // the 90/90 with the hands down, then the BACK leg (knee and foot together)
  // lifted off the floor while the front leg stays put (90/90 Back Leg Lift).
  ninetyNinetyBackLegLiftFlow: animatedFigure([
    stick({
      head: [58, 51], neck: [56, 62], shoulders: [[46, 66], [66, 66]], hip: Z_SIT_HIP_L,
      arms: [[[40, 86], [38, 114]], [[72, 90], [78, 114]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
    stick({
      head: [58, 51], neck: [56, 62], shoulders: [[46, 66], [66, 66]], hip: Z_SIT_HIP_L,
      arms: [[[40, 86], [38, 114]], [[72, 90], [78, 114]]],
      legs: [Z_SIT_LEGS_L[0], [[16, 91], [24, 83]]],
      prop: Z_SIT_FLOOR,
    }),
  ]),

  // C156 - 2-frame flip book, seen from directly overhead on the mat: sitting
  // with straight legs spread wide, then folded forward between them with the
  // arms walked out in front (Seated Straddle Fold). A front view of this read
  // as someone standing with the legs apart, which is why it is drawn from above.
  seatedStraddleFoldFlow: animatedFigure([
    stick({
      head: [50, 96], headR: 10, neck: [50, 96], shoulders: [[33, 96], [67, 96]], hip: [50, 96],
      arms: [[[24, 107], [21, 123]], [[76, 107], [79, 123]]],
      legs: [[[33, 68], [19, 39]], [[67, 68], [81, 39]]],
      prop: MAT,
    }),
    stick({
      head: [50, 45], headR: 9, neck: [50, 58], shoulders: [[37, 62], [63, 62]], hip: [50, 96],
      arms: [[[36, 40], [42, 20]], [[64, 40], [58, 20]]],
      legs: [[[33, 68], [19, 39]], [[67, 68], [81, 39]]],
      prop: MAT,
    }),
  ]),

  // C157 - 3-frame flip book, side view: the beast kick-through done on the
  // forearms (Forearm Kick-Through). Same three beats as
  // kickThroughBeastFlow, with the shoulders dropped so the forearm lies flat.
  forearmBeastKickThroughFlow: animatedFigure([
    stick({
      head: [19, 86], headR: 7, neck: [29, 92], hip: [62, 76],
      arms: [[[30, 116], [10, 118]], [[35, 116], [15, 118]]],
      legs: [[[74, 101], [82, 118]], [[68, 102], [73, 118]]],
      prop: KT_FLOOR,
    }),
    stick({
      head: [19, 88], headR: 7, neck: [29, 94], hip: [60, 88],
      arms: [[[30, 116], [10, 118]], [[46, 78], [38, 105]]],
      legs: [[[76, 109], [91, 118]], [[68, 112], [49, 114]]],
      prop: KT_FLOOR,
    }),
    stick({
      head: [27, 79], headR: 7, neck: [27, 91], hip: [50, 106],
      arms: [[[25, 116], [6, 118]], [[40, 100], [46, 84]]],
      legs: [[[72, 94], [80, 118]], [[74, 104], [96, 102]]],
      prop: KT_FLOOR,
    }),
  ]),

  // C158 - 4-frame flip book: lying flat (side view, so it reads as lying),
  // then from the front sitting in a 90/90, up on both knees, and standing,
  // hands held up the whole way (90/90 Get-Up).
  noHandsGetUpFlow: animatedFigure([
    stick({
      head: [13, 119], headR: 7, neck: [23, 121], hip: [58, 123],
      arms: [[[32, 107], [42, 95]]],
      legs: [[[77, 123], [95, 125]]],
      prop: GROUND(4, 98, 129),
    }),
    stick({
      head: [54, 51], neck: [54, 62], shoulders: [[44, 66], [64, 66]], hip: Z_SIT_HIP_L,
      arms: [[[34, 80], [42, 66]], [[74, 80], [68, 66]]],
      legs: Z_SIT_LEGS_L,
      prop: GROUND(4, 98, 129),
    }),
    stick({
      head: [50, 36], neck: [50, 47], shoulders: [[38, 52], [62, 52]], hip: [50, 94],
      arms: [[[27, 68], [31, 50]], [[73, 68], [69, 50]]],
      legs: [[[43, 123], [30, 114]], [[57, 123], [70, 114]]],
      prop: GROUND(4, 98, 129),
    }),
    stick({
      head: [50, 14], neck: [50, 25], shoulders: [[38, 30], [62, 30]], hip: [50, 76],
      arms: [[[27, 46], [31, 28]], [[73, 46], [69, 28]]],
      legs: [[[45, 101], [43, 127]], [[55, 101], [57, 127]]],
      prop: GROUND(4, 98, 129),
    }),
  ]),

  // C159 - 4-frame flip book, side view facing right: standing on one foot,
  // down onto one hand planted IN FRONT with the other foot held off the floor
  // behind, lying back, and up again through the same hand and foot
  // (One-Hand, One-Foot Get-Up).
  oneHandGetUpFlow: animatedFigure([
    stick({
      head: [48, 20], headR: 7, neck: [46, 31], hip: [42, 79],
      arms: [[[60, 46], [72, 54]]],
      legs: [[[45, 105], [46, 130]], [[34, 102], [18, 112]]],
      prop: GROUND(4, 98, 131),
    }),
    stick({
      head: [70, 72], headR: 7, neck: [61, 80], hip: [34, 104],
      arms: [[[74, 104], [82, 128]], [[46, 68], [32, 60]]],
      legs: [[[62, 108], [50, 130]], [[40, 122], [16, 114]]],
      prop: GROUND(4, 98, 131),
    }),
    stick({
      head: [12, 121], headR: 7, neck: [22, 123], hip: [56, 125],
      arms: [[[30, 108], [42, 98]]],
      legs: [[[68, 106], [64, 129]], [[76, 114], [95, 104]]],
      prop: GROUND(4, 98, 131),
    }),
    stick({
      head: [70, 72], headR: 7, neck: [61, 80], hip: [34, 104],
      arms: [[[74, 104], [82, 128]], [[46, 68], [32, 60]]],
      legs: [[[62, 108], [50, 130]], [[40, 122], [16, 114]]],
      prop: GROUND(4, 98, 131),
    }),
  ]),

  // C160 - 3-frame flip book, side view on the crab: hips up on both hands,
  // then one hand brought across the chest, then stretched long past the
  // planted hand as the torso turns after it (Crab Twist Side Reach).
  crabSideReachFlow: animatedFigure([
    stick({
      head: [22, 68], headR: 7, neck: [30, 78], hip: [62, 82],
      arms: [[[26, 100], [24, 122]], [[34, 100], [32, 122]]],
      legs: [[[86, 84], [88, 122]], [[81, 86], [79, 122]]],
      prop: GROUND(2, 98, 124),
      extra: NOSE(27, 67, 31.5, 66),
    }),
    stick({
      head: [22, 66], headR: 7, neck: [31, 77], shoulders: [[29, 86], [35, 69]], hip: [62, 80],
      arms: [[[25, 104], [24, 122]]],
      legs: [[[86, 82], [88, 122]], [[81, 84], [79, 122]]],
      prop: GROUND(2, 98, 124) + TURN_ARROW,
      extra: NOSE(18, 66, 13.5, 67) + OVER_ARM([35, 69], [52, 70], [34, 86]),
    }),
    stick({
      head: [23, 66], headR: 7, neck: [31, 77], shoulders: [[29, 86], [35, 69]], hip: [62, 80],
      arms: [[[25, 104], [24, 122]]],
      legs: [[[86, 82], [88, 122]], [[81, 84], [79, 122]]],
      prop: GROUND(2, 98, 124) + TURN_ARROW,
      extra: NOSE(20, 70, 16.5, 74.5) + OVER_ARM([35, 72], [23, 87], [5, 99]),
    }),
  ]),

  // C118 - 2-frame flip book, side view: standing tall, then sat back and down
  // until the thighs are level with the floor, arms reaching forward to
  // balance (Bodyweight Squat). The plain squat every other squat here is a
  // variation of. Feet are pinned; it stops at thighs-level on purpose, which
  // is what separates it from deepSquat's below-the-knees hold.
  bodyweightSquatFlow: animatedFigure([
    stick({
      head: [56, 18], headR: 7, neck: [54, 29], hip: [52, 78],
      arms: [[[56, 52], [58, 72]]],
      legs: [[[55, 104], [58, 131]], [[49, 104], [52, 131]]],
      prop: GROUND(8, 98, 133),
    }),
    stick({
      head: [62, 50], headR: 7, neck: [56, 61], hip: [36, 104],
      arms: [[[76, 65], [95, 66]]],
      legs: [[[62, 104], [58, 131]], [[56, 106], [52, 131]]],
      prop: GROUND(8, 98, 133),
    }),
  ]),

  // C119 - 2-frame flip book, side view: balanced on one leg with the other
  // held just off the floor in front, then sunk on the standing leg until the
  // front heel touches the floor (Single-Leg Squat to Heel Touch). The front
  // foot is drawn in both frames, flexed toes-up, because where that heel is
  // IS the exercise: clear of the floor at the top, just touching it at the
  // bottom. The standing foot is pinned. Deeper than pistolSquatHold's 45
  // degrees, since on a flat floor the heel only reaches when you sink low.
  singleLegSquatHeelTouchFlow: animatedFigure([
    stick({
      head: [50, 24], headR: 7, neck: [46, 35], hip: [44, 80],
      arms: [[[56, 56], [62, 74]]],
      legs: [[[45, 106], [44, 133]], [[54, 104], [64, 124]]],
      prop: GROUND(8, 96, 133),
      extra: BONE(64, 124, 69, 117, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [56, 53], headR: 7, neck: [50, 64], hip: [30, 104],
      arms: [[[68, 72], [88, 74]]],
      legs: [[[54, 110], [44, 133]], [[53, 118], [76, 131]]],
      prop: GROUND(8, 96, 133),
      extra: BONE(76, 131, 81, 122, W.foot[0], W.foot[1]),
    }),
  ]),

  // C120 - 4-frame flip book, side view: plank, down into the push-up, then
  // the lift and the kick-through finish (Push-Up to Kick-Through). The plank,
  // lift and finish are Kick-Through's own shared frames; the push-up bottom
  // sits on the same floor line, so it reads as exactly what it is.
  pushUpKickThroughFlow: animatedFigure([
    stick(KT_PLANK),
    stick({
      head: [16, 74], headR: 7, neck: [24, 80], hip: [58, 100],
      arms: [[[32, 100], [24, 118]], [[37, 100], [29, 118]]],
      legs: [[[76, 109], [92, 118]], [[72, 110], [87, 118]]],
      prop: KT_FLOOR,
    }),
    stick(KT_LIFT),
    stick(KICK_THROUGH),
  ]),

  // C125 - 3-frame flip book, side view: plank, one knee driven in toward the
  // chest, then the kick-through finish (Mountain Climbers to Kick-Through).
  // The middle frame is mountainClimber moved onto the kick-through floor line
  // with the second arm and leg drawn in; first and last are the shared
  // KT_PLANK and KICK_THROUGH.
  mountainClimberKickThroughFlow: animatedFigure([
    stick(KT_PLANK),
    stick({
      head: [16, 60], headR: 7, neck: [24, 66], hip: [58, 92],
      arms: [[[24, 92], [24, 118]], [[29, 92], [29, 118]]],
      legs: [[[76, 105], [92, 118]], [[40, 86], [34, 102]]],
      prop: KT_FLOOR,
    }),
    stick(KICK_THROUGH),
  ]),

  // C126 - 3-frame flip book, side view: plank, one hand lifted to tap the
  // opposite shoulder, then the kick-through finish (Shoulder Tap to
  // Kick-Through). The tapping hand is the one that stays up for the kick, so
  // it carries straight on into the fist-to-chest of the finish. The middle
  // frame is shoulderTapFlow's tap moved onto the kick-through floor line.
  shoulderTapKickThroughFlow: animatedFigure([
    stick(KT_PLANK),
    stick({
      head: [16, 60], headR: 7, neck: [24, 66], hip: [58, 92],
      arms: [[[24, 92], [24, 118]], [[34, 82], [26, 70]]],
      legs: [[[76, 105], [92, 118]], [[72, 106], [87, 118]]],
      prop: KT_FLOOR,
    }),
    stick(KICK_THROUGH),
  ]),

  // C121 - 3-frame flip book on the plank base: plank, down into the push-up,
  // then rolled open onto one straight arm with the other reaching straight
  // up (Push-Up to Side Plank). Seen from the side the rolled-open body keeps
  // the plank's line, so the arm going from the floor to the ceiling is the
  // whole picture of the rotation. The supporting hand and feet are pinned.
  pushUpSidePlankFlow: animatedFigure([
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[32, 84], [34, 110]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]], [[38, 92], [34, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [15, 49], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[25, 34], [26, 10]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C122 - 2-frame flip book, front view: standing with the hands on the hips,
  // then balanced on one leg with the other lifted straight out to the side
  // (Standing Lateral Leg Raise). The torso stays dead upright in both frames:
  // leaning away is how the lift gets faked, so the drawing doesn't.
  standingLateralLegRaiseFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[26, 54], [40, 76]], [[74, 54], [60, 76]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[26, 54], [40, 76]], [[74, 54], [60, 76]]],
      legs: [[[47, 106], [45, 133]], [[70, 95], [88, 110]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C16 — 2-frame flip book on the plank base: straight-armed at the top,
  // then lower with the elbow bent back alongside the ribs (Push-Up).
  pushUpFlow: animatedFigure([
    stick(PLANK),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C17 — plank with one knee driven up under the torso (Mountain
  // Climber).
  mountainClimber: svg(stick({
    head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
    arms: [[[24, 84], [24, 110]]],
    legs: [[[76, 97], [92, 110]], [[40, 78], [34, 94]]],
    prop: GROUND(8, 98, 112),
  })),

  // C18 — 3-frame flip book, all sharing the same kneeling-lunge base and
  // the same planted supporting arm: hand down, mid-rise, then fully
  // rotated with the free arm reaching for the ceiling (World's Greatest
  // Stretch). Showing the rotation reads far better than any single frame
  // of it. The hip sits low, level with the front knee: drawn higher, the
  // front shin and the planted forearm have to stretch to reach the floor,
  // which is exactly how they once ended up at 40 and 46 units against a
  // 27-unit torso.
  worldsGreatestFlow: animatedFigure([
    stick({
      head: [85, 102], headR: 7, neck: [76, 98], hip: [48, 106],
      arms: [[[78, 114], [80, 130]], [[82, 113], [85, 129]]],
      legs: [[[68, 106], [68, 132]], [[30, 126], [14, 131]]],
      prop: GROUND(6, 96, 132),
    }),
    stick({
      head: [88, 97], headR: 7, neck: [76, 97], hip: [48, 106],
      arms: [[[78, 113], [80, 130]], [[79, 80], [83, 64]]],
      legs: [[[68, 106], [68, 132]], [[30, 126], [14, 131]]],
      prop: GROUND(6, 96, 132),
    }),
    stick({
      head: [87, 94], headR: 7, neck: [75, 95], hip: [48, 106],
      arms: [[[78, 112], [80, 130]], [[75, 77], [75, 59]]],
      legs: [[[68, 106], [68, 132]], [[30, 126], [14, 131]]],
      prop: GROUND(6, 96, 132),
    }),
  ]),

  // C19 — side view, back knee down and that shin propped straight up
  // against a wall behind, hips sunk forward (Couch Stretch). The wall is
  // drawn in because the exaggerated shin angle only makes sense once you
  // can see what it's leaning on.
  couchStretch: svg(stick({
    head: [50, 42], headR: 7, neck: [54, 54], hip: [58, 102],
    arms: [[[48, 76], [36, 96]]],
    legs: [[[30, 102], [30, 132]], [[78, 130], [84, 101]]],
    prop: PROP('M86 20 V132') + GROUND(6, 90, 132),
  })),

  // C20 — side view tabletop (knees down, unlike plank), opposite arm
  // reaching forward and opposite leg reaching back in one long line
  // (Bird Dog).
  // Thigh and shin are kept to roughly equal lengths: drawn from a high hip
  // the thigh becomes one long post to the floor with a stub of a shin, and
  // the whole figure reads as a table rather than as someone kneeling.
  birdDog: svg(stick({
    head: [19, 83], headR: 7, neck: [32, 84], hip: [64, 86],
    arms: [[[30, 103], [28, 122]], [[20, 69], [6, 60]]],
    legs: [[[62, 119], [92, 123]], [[80, 72], [96, 58]]],
    prop: GROUND(6, 96, 124),
  })),

  // C21 - 2-frame flip book, side view: on the back with both feet planted
  // and the hips resting on the floor, then the hips driven up until
  // shoulder, hip and knee form one unbroken line (Glute Bridge). It used to
  // be the top position alone, which showed where the move ends but not that
  // the hips start on the floor. Built on the same base as
  // singleLegBridgeFlow - shoulders, arms and the planted foot pinned in the
  // same places - so the two bridges read as one family.
  gluteBridge: animatedFigure([
    stick({
      head: [14, 108], headR: 7, neck: [24, 104], hip: [58, 116],
      arms: [[[38, 116], [52, 120]]],
      legs: [[[78, 96], [88, 122]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [14, 108], headR: 7, neck: [24, 104], hip: [58, 96],
      arms: [[[38, 116], [52, 120]]],
      legs: [[[82, 90], [88, 122]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C115 - 2-frame flip book, side view: on the back with one foot planted and
  // the other leg pointing straight at the ceiling, then the hips driven up
  // off the planted heel until shoulders, hip and knee line up (Single-Leg
  // Glute Bridge). Shoulders, arms and the planted foot are pinned; the raised
  // leg rides up with the hips but stays vertical, because a leg that drifts
  // down is the most common way this turns into a two-leg bridge.
  singleLegBridgeFlow: animatedFigure([
    stick({
      head: [14, 108], headR: 7, neck: [24, 104], hip: [58, 116],
      arms: [[[38, 116], [52, 120]]],
      legs: [[[78, 96], [88, 122]], [[62, 90], [66, 64]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [14, 108], headR: 7, neck: [24, 104], hip: [58, 96],
      arms: [[[38, 116], [52, 120]]],
      legs: [[[82, 90], [88, 122]], [[62, 70], [66, 44]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C22 — side view, lying on the back with one arm and the opposite leg
  // reaching away while the other pair stays stacked over the torso (Dead
  // Bug).
  deadBug: svg(stick({
    head: [14, 96], headR: 7, neck: [22, 94], hip: [58, 96],
    arms: [[[24, 74], [24, 56]], [[16, 80], [6, 70]]],
    legs: [[[58, 64], [72, 60]], [[78, 94], [94, 96]]],
    prop: GROUND(6, 96, 108),
  })),

  // C23 — propped on one forearm with the body in a straight line from
  // head to heels and the top arm reaching for the ceiling (Side Plank
  // Hold, Elbow). The forearm runs along the floor rather than straight down,
  // which is what separates it from a plank.
  sidePlank: svg(stick({
    head: [18, 48], headR: 7, neck: [26, 54], hip: [62, 88],
    arms: [[[24, 118], [6, 116]], [[30, 36], [34, 16]]],
    legs: [[[78, 102], [94, 120]]],
    prop: GROUND(6, 96, 124),
  })),

  // C113 - 2-frame flip book, seen from the front: lying on one side propped
  // on the forearm, top hand behind the head, hip resting on the floor; then
  // the hip lifted up off the floor while the feet stay down (Side Curl). It
  // was first drawn with the legs lifting and the hip pinned, which is the
  // movement backwards. Forearm, top arm and feet are pinned; only the hip
  // travels, and it rises a little past a straight line so the lift reads.
  sideCurlFlow: animatedFigure([
    stick({
      head: [84, 88], headR: 7, neck: [74, 96], hip: [48, 112],
      arms: [[[76, 118], [60, 120]], [[66, 78], [80, 82]]],
      legs: [[[24, 116], [4, 118]], [[24, 113], [4, 115]]],
      prop: GROUND(2, 98, 122),
    }),
    stick({
      head: [84, 88], headR: 7, neck: [74, 96], hip: [48, 100],
      arms: [[[76, 118], [60, 120]], [[66, 78], [80, 82]]],
      legs: [[[26, 110], [4, 118]], [[26, 107], [4, 115]]],
      prop: GROUND(2, 98, 122),
    }),
  ]),

  // C24 - side view, hips sitting back on the heels with the torso folded
  // all the way forward and the arms stretched out along the floor
  // (Kneeling Rest). A calisthenics-side twin of the yoga `kneelingFold`,
  // kept separate so editing one can't disturb the other.
  // The hips sit BEHIND the knees, over the heels, and only about a hand's
  // height off the floor. Drawn with the hips high and forward of the heels
  // instead, the figure stretches out into a long ramp and reads as an
  // inclined plank; drawn all the way down, the thigh and shin overlap into
  // one horizontal bar and it reads as lying face down. This is the pose at
  // the tightness it's actually held at.
  kneelingRest: svg(stick({
    head: [30, 113], headR: 7, neck: [44, 108], hip: [82, 94],
    arms: [[[32, 118], [12, 120]]],
    legs: [[[70, 118], [92, 120]]],
    prop: GROUND(6, 96, 124),
  })),

  // C25 — seated with the soles of the feet together and the knees dropped
  // wide (Butterfly Rock) — the diamond the legs make is the whole shape,
  // and it's why this can't reuse the yoga `seatedNeutral`, which is
  // cross-legged.
  butterflySit: svg(stick({
    head: [50, 30], neck: [50, 40], shoulders: [[40, 45], [60, 45]], hip: [50, 88],
    arms: [[[34, 58], [42, 84]], [[66, 58], [58, 84]]],
    legs: [[[22, 96], [48, 106]], [[78, 96], [52, 106]]],
    prop: GROUND(8, 92, 110),
  })),

  // C26 — 2-frame flip book on the plank base with the arms locked
  // straight the whole time: shoulder blades pinched together so the chest
  // sinks between them, then pushed apart so the upper back rounds up
  // (Scapular Push-Up). The only thing that changes is shoulder height,
  // because that's the only thing that moves.
  scapPushUpFlow: animatedFigure([
    stick({
      head: [15, 64], headR: 7, neck: [24, 70], hip: [58, 86],
      arms: [[[24, 90], [24, 110]]],
      legs: [[[76, 98], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [15, 48], headR: 7, neck: [24, 54], hip: [58, 84],
      arms: [[[24, 82], [24, 110]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C27 — 2-frame flip book seen from directly overhead, face down on a
  // mat, arms bent in a "W": one forearm rotates up toward the ear, then
  // the other (Prone W-Rotation). Overhead because the exercise is about
  // arm shape and rotation relative to the body, which a side view flattens
  // to nothing; the mat outline is what says "lying down", not "standing".
  proneWFlow: animatedFigure([
    stick({
      head: [50, 22], neck: [50, 32], shoulders: [[36, 38], [64, 38]], hip: [50, 92],
      arms: [[[24, 46], [28, 18]], [[76, 46], [72, 38]]],
      legs: [[[44, 112], [42, 132]], [[56, 112], [58, 132]]],
      prop: MAT,
    }),
    stick({
      head: [50, 22], neck: [50, 32], shoulders: [[36, 38], [64, 38]], hip: [50, 92],
      arms: [[[24, 46], [28, 38]], [[76, 46], [72, 18]]],
      legs: [[[44, 112], [42, 132]], [[56, 112], [58, 132]]],
      prop: MAT,
    }),
  ]),

  // C28 — 2-frame flip book alternating a bent-elbow "W" with a
  // straight-arm overhead "Y" (W-Slide) — the exercise is literally named
  // for sliding between these two shapes.
  wSlideFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[28, 34], [26, 16]], [[72, 34], [74, 16]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[30, 18], [18, 6]], [[70, 18], [82, 6]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
  ]),

  // C29 — 2-frame flip book, side view: the elbow pinned at rib height
  // with the forearm forward (the "L"), then driven straight back past the
  // ribs as the shoulder blade squeezes (L-Pull). Side-on because the pull
  // travels backwards, which a front view can't show at all.
  lPullFlow: animatedFigure([
    stick({
      head: [46, 18], headR: 7, neck: [50, 28], hip: [48, 80],
      arms: [[[50, 52], [72, 52]]],
      legs: LEGS_SIDE,
      prop: FLOOR_STAND,
    }),
    stick({
      head: [46, 18], headR: 7, neck: [50, 28], hip: [48, 80],
      arms: [[[34, 54], [58, 50]]],
      legs: LEGS_SIDE,
      prop: FLOOR_STAND,
    }),
  ]),

  // C30 — standing, arms straight out to the sides in a level T
  // (T-Raise). Ordinary hip-width legs, NOT the wide warrior stance of the
  // yoga `standingArmsOutT` — this is a shoulder-blade squeeze, and its
  // cue never mentions a stance at all.
  standingTArms: svg(stick({
    ...STAND_FRONT,
    arms: [[[24, 33], [10, 33]], [[76, 33], [90, 33]]],
    legs: LEGS_FRONT,
    prop: FLOOR_STAND,
  })),

  // C31 — standing, straight arms overhead and splayed wider than the head
  // into a clear Y (Y-Raise). Deliberately wider than the yoga
  // `standingArmsUp`, whose arms sit close enough to the head to read as a
  // goalpost — which would make this indistinguishable from W-Slide.
  standingYArms: svg(stick({
    ...STAND_FRONT,
    arms: [[[28, 20], [18, 6]], [[72, 20], [82, 6]]],
    legs: LEGS_FRONT,
    prop: FLOOR_STAND,
  })),

  // C32 — 2-frame flip book: an L-sit (sitting tall, legs straight ahead,
  // hands planted by the hips), then the lift itself — hips pressed up so
  // shoulders, hips and knees make a tabletop (Crab Lift).
  crabLiftFlow: animatedFigure([
    stick({
      head: [28, 58], headR: 7, neck: [34, 66], hip: [34, 104],
      arms: [[[26, 86], [22, 120]]],
      legs: [[[62, 108], [92, 110]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [24, 66], headR: 7, neck: [32, 74], hip: [60, 80],
      arms: [[[22, 96], [16, 120]]],
      legs: [[[84, 84], [88, 120]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C33 - 2-frame flip book, front view on the shared Z_SIT legs: sitting in
  // the 90/90 with the hands on the hips, then the hips driven up and forward
  // until kneeling tall on the front shin and the back knee (90/90 Hip Lift).
  // Knees and feet are pinned and the hands never touch the floor - the glutes
  // do the lifting. This was "Z-Sit Lift" (a Z-sit is the same seated
  // position), drawn as a small hands-assisted hover whose two frames barely
  // differed; the move worth doing goes all the way up to kneeling.
  ninetyNinetyHipLiftFlow: animatedFigure([
    stick({
      head: [54, 51], neck: [54, 62], shoulders: [[44, 66], [64, 66]], hip: Z_SIT_HIP_L,
      arms: [[[38, 82], [48, 96]], [[70, 82], [60, 96]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
    stick({
      head: [52, 37], neck: [52, 48], shoulders: [[42, 52], [62, 52]], hip: [52, 90],
      arms: [[[36, 68], [46, 84]], [[68, 68], [58, 84]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
  ]),

  // C34 — 2-frame flip book, front view, seated in a 90/90 on the shared Z_SIT
  // legs with the hands down for support, then switched to the other side
  // (90/90 Switch). The chest turns with the knees, shown by the narrowed
  // shoulder bar and the head shifting toward the front knee.
  ninetyNinetyFlow: animatedFigure([
    stick({
      head: [58, 51], neck: [56, 62], shoulders: [[46, 66], [66, 66]], hip: Z_SIT_HIP_L,
      arms: [[[40, 86], [38, 106]], [[72, 90], [78, 114]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
    stick({
      head: [42, 51], neck: [44, 62], shoulders: [[34, 66], [54, 66]], hip: Z_SIT_HIP_R,
      arms: [[[28, 90], [22, 114]], [[60, 86], [62, 106]]],
      legs: Z_SIT_LEGS_R,
      prop: Z_SIT_FLOOR,
    }),
  ]),

  // C35 - 3-frame flip book, side view: a straight-armed plank, then one hand
  // lifting toward the chest as the opposite leg folds under the body, then
  // that leg kicked straight through and out with the hips dropped low and the
  // planted hand behind (Kick-Through). Started from a plank rather than the
  // bear it was first sourced from. All three frames are the shared KT_*
  // bases above.
  kickThroughFlow: animatedFigure([
    stick(KT_PLANK),
    stick(KT_LIFT),
    stick(KICK_THROUGH),
  ]),

  // C36 — side view, lying face down with one leg swung high up and across
  // the body toward the opposite hand — the actual "scorpion" shape this
  // is named for (Scorpion Heel Taps).
  scorpionTwist: svg(stick({
    head: [16, 96], headR: 7, neck: [24, 94], hip: [62, 98],
    arms: [[[18, 104], [8, 110]]],
    legs: [[[80, 100], [94, 104]], [[70, 64], [44, 52]]],
    prop: GROUND(6, 96, 116),
  })),

  // C37 — 2-frame flip book seen from overhead: knees bent and squeezed
  // together, then allowed to fall open to the sides (Lying Knee Drops).
  // Symmetric — both knees move away from each other, which is what makes
  // it a different exercise from the wipers below and not just a
  // relabelled copy the way it used to be.
  kneeDropsFlow: animatedFigure([
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[45, 104], [45, 130]], [[55, 104], [55, 130]]],
      prop: MAT,
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[22, 100], [36, 128]], [[78, 100], [64, 128]]],
      prop: MAT,
    }),
  ]),

  // C38 — 2-frame flip book seen from overhead: both knees stay together
  // and sway to one side, then the other (Windshield Wipers). The
  // both-knees-same-direction motion is exactly what separates this from
  // kneeDropsFlow above.
  windshieldWiperFlow: animatedFigure([
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[26, 98], [40, 126]], [[34, 102], [48, 130]]],
      prop: MAT,
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[74, 98], [60, 126]], [[66, 102], [52, 130]]],
      prop: MAT,
    }),
  ]),

  // C39 — 2-frame flip book seen from overhead: one knee drawn in with the
  // opposite shoulder rotating toward it, then mirrored (Bicycle
  // Crunches). Overhead is the only view that shows the cross-body part,
  // which is the whole exercise.
  bicycleFlow: animatedFigure([
    stick({
      head: [50, 26], neck: [50, 36], shoulders: [[38, 40], [62, 48]], hip: [50, 84],
      arms: [[[30, 34], [42, 24]], [[68, 42], [58, 28]]],
      legs: [[[64, 96], [58, 120]], [[40, 106], [36, 132]]],
      prop: MAT,
    }),
    stick({
      head: [50, 26], neck: [50, 36], shoulders: [[38, 48], [62, 40]], hip: [50, 84],
      arms: [[[30, 42], [42, 28]], [[68, 34], [58, 24]]],
      legs: [[[36, 96], [42, 120]], [[60, 106], [64, 132]]],
      prop: MAT,
    }),
  ]),

  // C40 — 2-frame flip book, side view: lying flat with the arms overhead
  // and the legs long, then folded shut with the torso and legs lifting to
  // meet over the hips (Suitcase Crunches).
  suitcaseFlow: animatedFigure([
    stick({
      head: [14, 100], headR: 7, neck: [22, 98], hip: [56, 102],
      arms: [[[18, 80], [8, 68]]],
      legs: [[[74, 104], [92, 106]]],
      prop: GROUND(6, 96, 118),
    }),
    stick({
      head: [28, 70], headR: 7, neck: [36, 78], hip: [56, 104],
      arms: [[[40, 64], [50, 56]]],
      legs: [[[74, 74], [84, 56]]],
      prop: GROUND(6, 96, 118),
    }),
  ]),

  // C41 — 2-frame flip book, side view: seated in a reclined V with the
  // feet lifted, clasped hands swinging from one side to the other. Legs
  // and torso are held fixed across both frames so only the twist reads
  // (Russian Twists).
  // The seat sits ON the floor line. Floated clear of it the figure reads as
  // hovering in a crunch, and this exercise is defined by balancing on your
  // backside.
  russianTwistFlow: animatedFigure([
    stick({
      head: [28, 77], headR: 7, neck: [34, 88], hip: [50, 118],
      arms: [[[50, 96], [66, 100]]],
      legs: [[[76, 96], [90, 118]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [28, 77], headR: 7, neck: [34, 88], hip: [50, 118],
      arms: [[[26, 96], [14, 98]]],
      legs: [[[76, 96], [90, 118]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C42 — 2-frame flip book on the plank base: both hands down, then the
  // near hand lifted across to the opposite shoulder while the hips stay
  // level (Shoulder Taps).
  shoulderTapFlow: animatedFigure([
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[32, 84], [34, 110]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[34, 74], [26, 62]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C117 - 3-frame flip book on the plank base: both hands down at the top,
  // down into the push-up, then back at the top with one hand lifted across
  // to the opposite shoulder (Shoulder Tap Push-Ups). Frames one and three are
  // shoulderTapFlow's own two frames and frame two is pushUpFlow's bottom with
  // the second hand added, so it reads literally as a push-up followed by a
  // shoulder tap - which is all the move is.
  shoulderTapPushUpFlow: animatedFigure([
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[32, 84], [34, 110]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]], [[38, 92], [34, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[34, 74], [26, 62]]],
      legs: [[[76, 97], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C43 — 2-frame flip book, side view: a low lunge held fixed while one arm
  // reaches forward, then sweeps straight back at shoulder height as the torso
  // rotates open (Lunge Reach and Twist). The arm stays level — it does not
  // arc up overhead, which is what earlier drawings of this showed and what
  // separates it from worldsGreatestFlow's reach for the ceiling.
  lungeReachFlow: animatedFigure([
    stick({
      head: [52, 42], headR: 7, neck: [46, 52], hip: [48, 84],
      arms: [[[58, 62], [72, 68]]],
      legs: [[[72, 94], [78, 132]], [[26, 110], [12, 128]]],
      prop: GROUND(6, 96, 132),
    }),
    stick({
      head: [50, 39], headR: 7, neck: [46, 50], hip: [48, 84],
      arms: [[[30, 51], [13, 52]]],
      legs: [[[72, 94], [78, 132]], [[26, 110], [12, 128]]],
      prop: GROUND(6, 96, 132),
    }),
  ]),

  // C44 — side view, facing left: half-kneeling with the back knee DOWN and
  // that foot's toes tucked under, heel up, weight pressed back into the ball
  // of the foot; front foot planted, hands on the floor (Kneeling Ankle Stretch). The
  // tucked foot is drawn explicitly because it is the stretch. An earlier
  // drawing left the back knee hovering above the floor and the toes out, and
  // read as someone standing hunched over a cane.
  kneelingAnkleStretch: svg(stick({
    head: [32, 76], headR: 7, neck: [40, 82], hip: [64, 108],
    arms: [[[34, 106], [30, 128]]],
    legs: [[[40, 106], [40, 128]], [[70, 128], [92, 120]]],
    prop: GROUND(6, 96, 132),
    extra: BONE(92, 120, 90, 131, W.foot[0], W.foot[1]) + BONE(90, 131, 81, 132, W.foot[1], 1.4),
  })),

  // C45 — 2-frame flip book, side view tabletop: the spine sagging and the
  // head lifting (cow), then rounding up with the chin tucked (cat). Drawn
  // with a curved spine rather than a straight one, because the arch IS the
  // exercise — the yoga `tabletop` this used to borrow is a flat back that
  // never moves.
  catCowFlow: animatedFigure([
    stick({
      head: [18, 46], headR: 7, neck: [28, 54], hip: [66, 62], spineBow: 10,
      arms: [[[28, 88], [28, 120]]],
      legs: [[[66, 120], [82, 124]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [24, 68], headR: 7, neck: [30, 60], hip: [66, 58], spineBow: -12,
      arms: [[[28, 88], [28, 120]]],
      legs: [[[66, 120], [82, 124]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C46 — side view, lower back pressed flat to the floor with the
  // shoulders and legs both hovering just off it, arms reaching past the
  // head (Hollow Body Hold). A hold, not a rep, so a single frame. Read
  // against supermanHold below: same shallow dish, but low, flat and with
  // the arms in line with the body.
  hollowBodyHold: svg(stick({
    head: [26, 84], headR: 7, neck: [34, 88], hip: [58, 110],
    arms: [[[24, 78], [10, 70]]],
    legs: [[[80, 96], [94, 80]]],
    prop: GROUND(6, 96, 116),
  })),

  // C62 - 2-frame flip book, side view: propped back on the hands with the
  // legs straight, swinging from just off the floor up past hip height (Leg
  // Raises). Everything above the hips is identical across both frames, so
  // the only thing that moves is what the exercise actually moves.
  legRaiseFlow: animatedFigure([
    stick({
      head: [24, 79], headR: 7, neck: [30, 90], hip: [46, 116],
      arms: [[[24, 104], [18, 120]]],
      legs: [[[70, 112], [94, 108]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [24, 79], headR: 7, neck: [30, 90], hip: [46, 116],
      arms: [[[24, 104], [18, 120]]],
      legs: [[[64, 96], [80, 74]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C64 - 2-frame flip book seen from overhead: legs straight, swung together
  // to one side of an object on the floor and then the other (Two-Leg Side
  // Sweep). Overhead because a side view cannot show lateral travel at all —
  // it is the whole exercise. Straight legs are what separate this from
  // windshieldWiperFlow above, which sweeps with the knees bent.
  twoLegSweepFlow: animatedFigure([
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[38, 102], [26, 126]], [[44, 104], [32, 128]]],
      prop: MAT + PROP('M44 116 H56 V126 H44 Z'),
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[62, 102], [74, 126]], [[56, 104], [68, 128]]],
      prop: MAT + PROP('M44 116 H56 V126 H44 Z'),
    }),
  ]),

  // C65 - 2-frame flip book seen from overhead: one straight leg crosses over
  // the object while the other stays put, then they swap (Single-Leg Side
  // Sweep). The stationary leg is the point — it is what tells this apart from
  // twoLegSweepFlow, where both legs travel together.
  singleLegSweepFlow: animatedFigure([
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[60, 102], [72, 126]], [[46, 104], [44, 130]]],
      prop: MAT + PROP('M44 116 H56 V126 H44 Z'),
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[38, 36], [62, 36]], hip: [50, 78],
      arms: [[[30, 50], [22, 70]], [[70, 50], [78, 70]]],
      legs: [[[40, 102], [28, 126]], [[54, 104], [56, 130]]],
      prop: MAT + PROP('M44 116 H56 V126 H44 Z'),
    }),
  ]),

  // C66 - 2-frame flip book, side view: tall on one leg, then hinged forward
  // with the free leg reaching straight back as the chest lowers (Single-Leg
  // Romanian Deadlift). The standing foot is pinned to the same spot in both
  // frames, since that's the one thing that must not move. The torso reads
  // shorter when folded — the same foreshortening toeTouchFlow uses — which is
  // what lets head-to-heel fit inside a 100-wide frame at all.
  singleLegRdlFlow: animatedFigure([
    stick({
      head: [48, 19], headR: 7, neck: [52, 29], hip: [56, 81],
      arms: [[[54, 54], [55, 78]]],
      legs: [[[57, 107], [58, 133]], [[62, 106], [70, 122]]],
      prop: GROUND(8, 98, 133),
    }),
    stick({
      head: [15, 97], headR: 7, neck: [24, 94], hip: [60, 82],
      arms: [[[25, 108], [26, 120]]],
      legs: [[[58, 107], [58, 133]], [[80, 76], [98, 70]]],
      prop: GROUND(8, 98, 133),
    }),
  ]),

  // C67 - side view, standing on one leg with the other heel drawn up behind
  // to the glute, the hand on that side holding the ankle and the free arm out
  // front for balance (Standing Quad Stretch). The forward arm is doing real
  // work: without it this is indistinguishable from someone just lifting a foot.
  standingQuadStretch: svg(stick({
    head: [44, 18], headR: 7, neck: [48, 28], hip: [50, 80],
    arms: [[[56, 53], [60, 78]], [[36, 40], [24, 40]]],
    legs: [[[50, 106], [49, 133]], [[54, 106], [60, 78]]],
    prop: FLOOR_STAND,
  })),

  // C68 - side view, facing a wall: heel down, the ball of the front foot set
  // up against the wall, knee driven forward toward it, hands on the wall
  // (Wall Ankle Stretch). The foot is drawn explicitly because its angle IS the
  // stretch — toes pulled up toward the shin, i.e. dorsiflexion.
  wallAnkleStretch: svg(stick({
    head: [66, 18], headR: 7, neck: [62, 28], hip: [58, 80],
    arms: [[[72, 42], [86, 38]]],
    legs: [[[72, 104], [76, 130]], [[50, 106], [42, 133]]],
    prop: PROP('M88 14 V133') + GROUND(8, 88, 133),
    extra: BONE(76, 130, 86, 118, W.foot[0], W.foot[1]),
  })),

  // C69 - 2-frame flip book, front view: feet wide with the arms straight out
  // in a T, then rotated down so one hand touches the opposite foot while the
  // other arm reaches for the ceiling (Windmill). Front-on because the cross-
  // body reach to the OPPOSITE foot is the whole point, and a side view would
  // hide which foot is being touched.
  windmillFlow: animatedFigure([
    stick({
      head: [50, 17], neck: [50, 28], shoulders: [[38, 33], [62, 33]], hip: [50, 80],
      arms: [[[26, 33], [12, 33]], [[74, 33], [88, 33]]],
      legs: [[[36, 106], [22, 133]], [[64, 106], [78, 133]]],
      prop: GROUND(6, 94, 133),
    }),
    stick({
      head: [72, 104], headR: 7, neck: [64, 94], hip: [50, 80],
      arms: [[[70, 112], [76, 128]], [[62, 70], [60, 46]]],
      legs: [[[36, 106], [22, 133]], [[64, 106], [78, 133]]],
      prop: GROUND(6, 94, 133),
    }),
  ]),

  // C70 - 2-frame flip book seen from overhead: kneeling with the hands walked
  // out wide and planted, the body rocking over to one side and then the other
  // (Kneeling Shoulder Rocks). Overhead, not front-on: from the front the thighs
  // of someone on hands and knees read as standing legs, and the pose turned
  // into a tent. Hands stay pinned to the top corners in both frames; only the
  // torso travels, and the arm on the far side lengthens into the stretch.
  kneelingShoulderRockFlow: animatedFigure([
    stick({
      head: [40, 36], headR: 7, neck: [42, 46], shoulders: [[32, 50], [52, 50]], hip: [46, 94],
      arms: [[[20, 38], [10, 22]], [[70, 36], [90, 22]]],
      legs: [[[40, 112], [40, 130]], [[52, 112], [52, 130]]],
      prop: MAT,
    }),
    stick({
      head: [60, 36], headR: 7, neck: [58, 46], shoulders: [[48, 50], [68, 50]], hip: [54, 94],
      arms: [[[30, 36], [10, 22]], [[80, 38], [90, 22]]],
      legs: [[[48, 112], [48, 130]], [[60, 112], [60, 130]]],
      prop: MAT,
    }),
  ]),

  // C71 - 2-frame flip book, side view: sitting back toward the heels, folded
  // forward, fingers laced behind the head with the elbows dropped toward the
  // floor — then one elbow opens up toward the ceiling (Kneeling Thoracic
  // Rotation). Built on kneelingRest's base so the two read as related. The
  // rising elbow is the only cue a side view can give for a rotation.
  kneelingThoracicRotationFlow: animatedFigure([
    stick({
      head: [24, 106], headR: 7, neck: [36, 100], hip: [74, 84],
      arms: [[[22, 120], [20, 104]]],
      legs: [[[76, 118], [94, 116]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [26, 96], headR: 7, neck: [38, 94], hip: [74, 84],
      arms: [[[36, 70], [26, 90]]],
      legs: [[[76, 118], [94, 116]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C72 - 2-frame flip book, front view: the same 90/90 on the shared Z_SIT legs
  // as ninetyNinetyFlow, but with both arms straight overhead and the hands
  // clasped, switching sides (90/90 Switch, Arms Overhead). Taking the hands off
  // the floor is exactly what makes this one harder.
  ninetyNinetyOverheadFlow: animatedFigure([
    stick({
      head: [56, 51], neck: [55, 62], shoulders: [[45, 66], [65, 66]], hip: Z_SIT_HIP_L,
      arms: [[[47, 44], [53, 22]], [[63, 44], [57, 22]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
    stick({
      head: [44, 51], neck: [45, 62], shoulders: [[35, 66], [55, 66]], hip: Z_SIT_HIP_R,
      arms: [[[37, 44], [43, 22]], [[53, 44], [47, 22]]],
      legs: Z_SIT_LEGS_R,
      prop: Z_SIT_FLOOR,
    }),
  ]),

  // C73 - 3-frame flip book, side view, facing left: squatting on the balls of
  // the feet with the hands planted behind, then rolling forward as the knees
  // come down, then the knees on the floor with the hips lifted and pressed
  // forward as the body arches back over the hands (Squat Roll to Hip Lift).
  // A fourth frame brings the roll back, with the hands swung forward.
  // The feet are drawn explicitly and pinned in all three frames, heel up with
  // the toes tucked flat on the floor, because that foot position is what the
  // whole movement rolls over. In the last frame the knee stays sharply bent
  // (about 40 degrees between thigh and shin) with the hip over the heel,
  // rather than opening up into a tall kneel.
  squatRollHipLiftFlow: animatedFigure([
    stick({
      head: [66, 69], headR: 7, neck: [70, 80], hip: [55, 110],
      arms: [[[67, 103], [70, 126]], [[79, 105], [85, 126]]],
      legs: [[[30, 104], [52, 120]]],
      prop: GROUND(6, 94, 132),
      extra: BONE(52, 120, 50, 131, W.foot[0], W.foot[1]) + BONE(50, 131, 41, 132, W.foot[1], 1.4) + FINGERTIPS(70, 126) + FINGERTIPS(85, 126) + BONE(61, 69, 57.5, 70, 3.4, 1.8),
    }),
    stick({
      head: [78, 70], headR: 7, neck: [72, 80], hip: [47, 104],
      arms: [[[68, 103], [70, 126]], [[80, 105], [85, 126]]],
      legs: [[[27, 118], [52, 120]]],
      prop: GROUND(6, 94, 132),
      extra: BONE(52, 120, 50, 131, W.foot[0], W.foot[1]) + BONE(50, 131, 41, 132, W.foot[1], 1.4) + FINGERTIPS(70, 126) + FINGERTIPS(85, 126) + BONE(73, 70, 69.5, 71, 3.4, 1.8),
    }),
    stick({
      head: [76, 76], headR: 7, neck: [68, 84], hip: [40, 106], spineBow: -7,
      arms: [[[65, 105], [70, 126]], [[77, 107], [85, 126]]],
      legs: [[[26, 128], [52, 120]]],
      prop: GROUND(6, 94, 132),
      extra: BONE(52, 120, 50, 131, W.foot[0], W.foot[1]) + BONE(50, 131, 41, 132, W.foot[1], 1.4) + FINGERTIPS(70, 126) + FINGERTIPS(85, 126) + BONE(72, 72, 69.8, 68.8, 3.4, 1.8),
    }),
    stick({
      head: [35, 72], headR: 7, neck: [42, 83], hip: [55, 110],
      arms: [[[29, 103], [15, 126]], [[38, 107], [28, 126]]],
      legs: [[[30, 104], [52, 120]]],
      prop: GROUND(6, 94, 132),
      extra: BONE(52, 120, 50, 131, W.foot[0], W.foot[1]) + BONE(50, 131, 41, 132, W.foot[1], 1.4) + FINGERTIPS(15, 126) + FINGERTIPS(28, 126) + BONE(30, 73, 26.5, 74, 3.4, 1.8),
    }),
  ]),

  // C74 - side view, a deep squat on the balls of both feet with the heels
  // lifted and the arms reaching forward, hands off the floor (Toe Squat Hold). The
  // foot is drawn explicitly because heels-up, weight-on-the-toes IS the
  // stretch; without it this is just a squat.
  toeSquatHold: svg(stick(TOE_SQUAT)),

  // C93 - 2-frame flip book, side view: the same deep squat with the feet flat,
  // then risen onto the balls of both feet (Squatting Heel Raise). The top
  // frame is TOE_SQUAT itself - this move is that hold turned into reps, which
  // is exactly how it was described. Limb lengths are identical frame to frame,
  // so the only thing that changes is the heel gap and the few units of lift
  // that come with it.
  squattingHeelRaiseFlow: animatedFigure([
    stick({
      head: [48, 74], headR: 7, neck: [52, 85], hip: [58, 121],
      arms: [[[36, 91], [18, 91]]],
      legs: [[[32, 107], [56, 130]]],
      prop: GROUND(8, 94, 132),
    }),
    stick(TOE_SQUAT),
  ]),

  // C94 - 2-frame flip book, FRONT view: a deep squat with the feet close
  // together, the knees splayed and the hands clasped at the chest, one knee
  // sinking toward the floor and then the other (Squat Knee Drops). Front-on
  // because the whole move is side to side, which a side view flattens to
  // nothing. Torso, arms and both feet are pinned, so the knees are the only
  // thing that moves, and the two frames are exact mirrors of each other.
  // The drop is drawn moderate on purpose. Taken as far as it actually goes,
  // the low knee ends up below the hip and the figure stops reading as a squat
  // at all - it reads as a lunge, which is a different exercise. Narrow feet
  // under splayed knees is what keeps the squat legible; the flip book supplies
  // the travel that the still frame deliberately understates.
  squatKneeDropFlow: animatedFigure([
    stick({
      head: [50, 62], neck: [50, 72], shoulders: [[40, 76], [60, 76]], hip: [50, 112],
      arms: [[[38, 90], [50, 86]], [[62, 90], [50, 86]]],
      legs: [[[30, 116], [40, 132]], [[74, 100], [60, 132]]],
      prop: GROUND(10, 90, 133),
    }),
    stick({
      head: [50, 62], neck: [50, 72], shoulders: [[40, 76], [60, 76]], hip: [50, 112],
      arms: [[[38, 90], [50, 86]], [[62, 90], [50, 86]]],
      legs: [[[26, 100], [40, 132]], [[70, 116], [60, 132]]],
      prop: GROUND(10, 90, 133),
    }),
  ]),

  // C95 - 2-frame flip book, FRONT view: a deep squat with the arms reaching
  // forward, the knees pressed wide open and then allowed back in (Squat Hip
  // Pulses). Front-on for the same reason as widePushUpFlow - knee WIDTH is the
  // entire exercise and a side view cannot show width at all. The cost is the
  // arms: reaching forward, they point straight at the viewer, so they are
  // drawn stubbed and meeting low in front rather than pretending to have
  // length. Read against squatKneeDropFlow: there the knees move one at a time,
  // here they move together. The inner frame is a normal squat width rather
  // than knees pressed together: drawn any narrower the legs straighten out in
  // projection and the figure stops reading as a squat.
  squatHipPulseFlow: animatedFigure([
    stick({
      head: [50, 60], neck: [50, 70], shoulders: [[40, 74], [60, 74]], hip: [50, 108],
      arms: [[[40, 86], [47, 94]], [[60, 86], [53, 94]]],
      legs: [[[18, 100], [26, 132]], [[82, 100], [74, 132]]],
      prop: GROUND(10, 90, 133),
    }),
    stick({
      head: [50, 60], neck: [50, 70], shoulders: [[40, 74], [60, 74]], hip: [50, 108],
      arms: [[[40, 86], [47, 94]], [[60, 86], [53, 94]]],
      legs: [[[30, 106], [26, 132]], [[70, 106], [74, 132]]],
      prop: GROUND(10, 90, 133),
    }),
  ]),

  // C75 - 3-frame flip book, side view on the plank base: plank, down to the
  // bottom of the push-up, then back up with one foot stepped forward beside
  // the hands and that side's hand lifted clear of the floor (Push-Up Lunge
  // Reach). Frames one and two are pushUpFlow's own, so the push-up half reads
  // identically; the support hand and back foot stay pinned through all three.
  pushUpLungeReachFlow: animatedFigure([
    stick(PLANK),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 88],
      arms: [[[24, 84], [24, 110]], [[14, 78], [8, 62]]],
      legs: [[[36, 90], [32, 110]], [[76, 99], [92, 110]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C76 - 2-frame flip book, side view, facing right: balanced on one leg, the
  // free FOOT reaching out to tap a potato in front, then one behind (Touch the
  // Potato). The standing foot is pinned and the torso leans away from each
  // reach to counterbalance. An earlier drawing had the hand doing the tapping;
  // it's the foot.
  touchPotatoFlow: animatedFigure([
    stick({
      head: [47, 21], headR: 7, neck: [44, 32], hip: [48, 82],
      arms: [[[54, 54], [72, 56]]],
      legs: [[[52, 107], [48, 133]], [[66, 105], [82, 129]]],
      prop: GROUND(6, 96, 133) + POTATO(16, 130) + POTATO(84, 130),
    }),
    stick({
      head: [63, 26], headR: 7, neck: [56, 35], hip: [50, 84],
      arms: [[[64, 56], [80, 56]]],
      legs: [[[54, 108], [50, 133]], [[34, 106], [18, 129]]],
      prop: GROUND(6, 96, 133) + POTATO(16, 130) + POTATO(84, 130),
    }),
  ]),

  // C77 - 2-frame flip book, front view: hands on hips, one knee lifted up in
  // front, then swung out to the side (Standing Hip Opener). The standing leg
  // and the arms are pinned; only the lifted knee travels.
  hipOpenerFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[26, 54], [40, 76]], [[74, 54], [60, 76]]],
      legs: [[[47, 106], [45, 133]], [[57, 63], [59, 89]]],
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[26, 54], [40, 76]], [[74, 54], [60, 76]]],
      legs: [[[47, 106], [45, 133]], [[80, 78], [82, 104]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C78 - 2-frame flip book, front view: standing with the arms down, then
  // sunk into a squat with both arms reaching straight overhead (Squat and
  // Reach). The squat is squatTwistFlow's, so the two read as siblings.
  squatReachFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[36, 56], [34, 78]], [[64, 56], [66, 78]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      head: [50, 62], neck: [50, 72], shoulders: [[40, 76], [60, 76]], hip: [50, 108],
      arms: [[[37, 52], [35, 28]], [[63, 52], [65, 28]]],
      legs: [[[26, 104], [30, 133]], [[74, 104], [70, 133]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C79 - 2-frame flip book, side view: hands behind the head at the bottom of
  // a reverse lunge, then standing on the front leg with the back knee driven
  // up and the elbow crunched down to meet it (Lunge Crunch). The front foot is
  // pinned across both frames.
  lungeCrunchFlow: animatedFigure([
    stick({
      head: [53, 34], headR: 7, neck: [48, 45], hip: [48, 92],
      arms: [[[62, 40], [54, 30]]],
      legs: [[[70, 98], [72, 133]], [[30, 124], [16, 133]]],
      prop: GROUND(8, 94, 133),
    }),
    stick({
      head: [74, 32], headR: 7, neck: [64, 40], hip: [60, 82],
      arms: [[[76, 52], [68, 30]]],
      legs: [[[68, 108], [72, 133]], [[80, 66], [74, 90]]],
      prop: GROUND(8, 94, 133),
    }),
  ]),

  // C80 - 2-frame flip book, front view: hands on hips, the chest and shoulders
  // turned to one side and then the other while the hips and legs stay square
  // (Standing Torso Twist). A narrowed, shifted shoulder bar is the rotation cue
  // a front view can give; the lower body is pinned to show it isn't turning.
  torsoTwistFlow: animatedFigure([
    stick({
      head: [42, 17], neck: [46, 28], shoulders: [[40, 33], [53, 33]], hip: [50, 80],
      arms: [[[22, 52], [41, 76]], [[56, 54], [59, 76]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      head: [58, 17], neck: [54, 28], shoulders: [[47, 33], [60, 33]], hip: [50, 80],
      arms: [[[44, 54], [41, 76]], [[78, 52], [59, 76]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
  ]),

  // C81 - side view, hands behind and feet flat with the hips pressed up level
  // with the knees, so shoulders-to-knees is one flat table top facing the
  // ceiling (Crab Hold). The top position of crabLiftFlow, held and
  // flattened; kept separate so the rep and the hold can't drift into each
  // other.
  reverseTabletop: svg(stick({
    head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
    arms: [[[24, 102], [22, 122]]],
    legs: [[[86, 84], [88, 122]]],
    prop: GROUND(6, 96, 124),
  })),

  // C82 - 2-frame flip book, side view: face-down in a bear with the knees
  // hovering, then turned through onto the back into a crab with the hips up
  // (Bear to Crab). Head stays on the left in both, so the flip from facing the
  // floor to facing the ceiling is the only change.
  bearToCrabFlow: animatedFigure([
    stick({
      head: [14, 84], headR: 7, neck: [24, 78], hip: [62, 80],
      arms: [[[24, 100], [24, 122]]],
      legs: [[[58, 110], [82, 120]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [22, 68], headR: 7, neck: [30, 78], hip: [62, 82],
      arms: [[[24, 100], [20, 122]]],
      legs: [[[84, 84], [88, 122]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C83 - 2-frame flip book, side view: landed on one foot with the knee
  // soft, then airborne on the same foot with the arms swung up (Single-Leg
  // Hops). The floor line is what says "off the ground".
  singleLegHopFlow: animatedFigure([
    stick({
      head: [55, 31], headR: 7, neck: [50, 41], hip: [48, 88],
      arms: [[[58, 62], [64, 80]]],
      legs: [[[58, 110], [52, 133]], [[38, 108], [28, 116]]],
      prop: GROUND(8, 94, 133),
    }),
    stick({
      head: [55, 15], headR: 7, neck: [50, 25], hip: [48, 72],
      arms: [[[60, 44], [66, 28]]],
      legs: [[[53, 96], [52, 119]], [[38, 92], [28, 100]]],
      prop: GROUND(8, 94, 133),
    }),
  ]),

  // C84 - side view, balanced on one leg with the knee bent to about 45
  // degrees, the other leg held straight out in front just off the floor and
  // the arms reaching forward (45-Degree Pistol Squat Hold). The straight
  // floating front leg is what separates it from every other one-leg squat.
  pistolSquatHold: svg(stick({
    head: [58, 40], headR: 7, neck: [52, 50], hip: [34, 92],
    arms: [[[68, 58], [84, 58]]],
    legs: [[[50, 110], [44, 133]], [[60, 104], [88, 114]]],
    prop: GROUND(8, 96, 133),
    // The outstretched foot, drawn flexed with the toes up so the heel is its
    // lowest point - and that heel sits well clear of the floor line. Without a
    // foot the leg just ends, and "is it touching?" has no answer.
    extra: BONE(88, 114, 92, 103, W.foot[0], W.foot[1]),
  })),

  // C85 - 2-frame flip book, side view: hips high in an upside-down V with the
  // arms straight, then the elbows bent so the head lowers toward the floor
  // while the hips stay up (Pike Push-Ups). Hands and feet pinned.
  pikePushUpFlow: animatedFigure([
    stick({
      head: [20, 98], headR: 7, neck: [30, 90], hip: [56, 62],
      arms: [[[24, 107], [18, 124]]],
      legs: [[[66, 93], [74, 124]]],
      prop: GROUND(6, 96, 126),
    }),
    stick({
      head: [22, 115], headR: 7, neck: [31, 106], hip: [54, 70],
      arms: [[[40, 112], [18, 124]]],
      legs: [[[65, 97], [74, 124]]],
      prop: GROUND(6, 96, 126),
    }),
  ]),

  // C86 - 2-frame flip book, side view on the plank base: straight-armed at the
  // top, then at the bottom of the push-up with one knee drawn up to the elbow
  // (Spiderman Push-Ups). Frame one is PLANK itself; frame two is pushUpFlow's
  // bottom with the knee added.
  spidermanPushUpFlow: animatedFigure([
    stick(PLANK),
    stick({
      head: [16, 66], headR: 7, neck: [24, 72], hip: [58, 92],
      arms: [[[32, 92], [24, 110]]],
      legs: [[[76, 101], [92, 110]], [[40, 97], [54, 104]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),

  // C87 - 2-frame flip book, seen head-on at floor level: head and shoulders
  // facing the camera with the hands planted well outside the shoulders, then
  // the elbows bent out wide as the chest lowers (Wide Push-Ups). Hand WIDTH is
  // the only difference from a regular push-up, and a side view can't show
  // width. Two other views were tried and rejected: overhead read as a T-pose,
  // and a raised front view put the receding legs up in the air like a
  // headstand. At floor level the body runs straight away from the camera and
  // hides behind the shoulders, so no legs are drawn. Hands pinned in both.
  widePushUpFlow: animatedFigure([
    stick({
      head: [50, 72], neck: [50, 82], shoulders: [[36, 84], [64, 84]], hip: [50, 90],
      arms: [[[24, 104], [14, 124]], [[76, 104], [86, 124]]],
      legs: [],
      prop: GROUND(6, 94, 126),
    }),
    stick({
      head: [50, 94], neck: [50, 104], shoulders: [[36, 106], [64, 106]], hip: [50, 112],
      arms: [[[18, 100], [14, 124]], [[82, 100], [86, 124]]],
      legs: [],
      prop: GROUND(6, 94, 126),
    }),
  ]),

  // C88 - 2-frame flip book, side view, facing left: a tight crawl position with
  // the hips high and the knees pulled forward toward the elbows, hovering off
  // the floor — then the elbows bent so the head drops toward the floor while
  // the knee stays tucked right up against the arm (Crawl Position Push-Up).
  // Hands and feet are pinned. The folded, knees-forward shape is the whole
  // difference from pushUpFlow's straight plank line.
  crawlPushUpFlow: animatedFigure([
    stick({
      head: [15, 90], headR: 7, neck: [26, 84], hip: [58, 72],
      arms: [[[24, 103], [22, 122]]],
      legs: [[[40, 96], [64, 120]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [19, 114], headR: 7, neck: [29, 106], hip: [58, 82],
      arms: [[[44, 110], [22, 122]]],
      legs: [[[40, 102], [64, 120]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C89 - 2-frame flip book, side view, facing left: tall on both knees with the
  // hips stacked over them, then hinged back so the seat travels behind and the
  // torso comes forward with a flat back (Kneeling Hip Hinge). The feet are
  // drawn lying flat along the floor behind the shins, tops down and soles up —
  // not tucked under like the toe work — because that's the position the
  // exercise is done in. Knees and feet are pinned; only the hip travels.
  kneelingHipHingeFlow: animatedFigure([
    stick({
      head: [42, 42], headR: 7, neck: [46, 52], hip: [44, 92],
      arms: [[[56, 70], [52, 88]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [24, 66], headR: 7, neck: [30, 74], hip: [60, 100],
      arms: [[[44, 86], [56, 96]]],
      legs: [[[40, 120], [70, 122]]],
      prop: GROUND(6, 96, 126),
      extra: BONE(70, 122, 86, 124, W.foot[0], W.foot[1]),
    }),
  ]),

  // C90 - 2-frame flip book, front view: sitting cross-legged with the arms out
  // to the sides and the elbows bent, then slid straight up overhead (Seated
  // Scapular Slides). The same slide as the standing W-Slide, done sitting so
  // the legs and low back can't help — which is the whole point, so the crossed
  // shins are drawn rather than implied.
  seatedScapSlideFlow: animatedFigure([
    stick({
      head: [50, 30], neck: [50, 40], shoulders: [[38, 45], [62, 45]], hip: [50, 88],
      arms: [[[26, 52], [14, 40]], [[74, 52], [86, 40]]],
      legs: [[[28, 98], [56, 106]], [[72, 98], [44, 106]]],
      prop: GROUND(8, 92, 110),
    }),
    stick({
      head: [50, 30], neck: [50, 40], shoulders: [[38, 45], [62, 45]], hip: [50, 88],
      arms: [[[36, 28], [40, 10]], [[64, 28], [60, 10]]],
      legs: [[[28, 98], [56, 106]], [[72, 98], [44, 106]]],
      prop: GROUND(8, 92, 110),
    }),
  ]),

  // C63 - 2-frame flip book, side view: the hips lift high into an
  // upside-down V, then roll forward and sink low as the chest opens (Down-Up
  // Dogs). The hands stay planted in the same spot across both frames, which
  // is what makes this read as the body rolling over them rather than as two
  // unrelated poses. Limb lengths are held equal frame to frame so nothing
  // appears to grow or shrink mid-flow.
  downUpDogFlow: animatedFigure([
    stick({
      head: [18, 100], headR: 7, neck: [30, 92], hip: [58, 68],
      arms: [[[23, 108], [16, 124]]],
      legs: [[[67, 96], [76, 124]]],
      prop: GROUND(6, 96, 126),
    }),
    stick({
      head: [16, 66], headR: 7, neck: [14, 80], hip: [38, 108],
      arms: [[[12, 98], [10, 116]]],
      legs: [[[67, 115], [96, 122]]],
      prop: GROUND(6, 96, 126),
    }),
  ]),

  // C47 - side view, face down and nearly flat: belly and hips on the floor,
  // chest, arms and legs each lifted only a little, so the body makes a
  // shallow banana just above the floor line (Superman Hold). It was drawn
  // with the chest and legs both raised about 40 degrees from a low hip, a
  // deep V that read exactly like a seated V-sit; the lift in a real superman
  // is small, and keeping it small is what says "lying on your stomach".
  supermanHold: svg(stick({
    head: [18, 96], headR: 7, neck: [28, 102], hip: [60, 109],
    arms: [[[14, 92], [2, 86]], [[16, 95], [4, 90]]],
    legs: [[[78, 105], [96, 100]]],
    prop: GROUND(2, 98, 116),
  })),

  // C48 — side view, hands and feet down with the knees bent and hovering
  // just off the floor line, one arm reaching to suggest the crawl (Bear
  // Crawl). A held "ready" position rather than an animated crawl.
  bearCrawl: svg(stick({
    head: [16, 54], headR: 7, neck: [24, 58], hip: [66, 58],
    arms: [[[24, 86], [24, 116]], [[34, 80], [42, 112]]],
    legs: [[[68, 88], [74, 116]], [[60, 88], [54, 116]]],
    prop: GROUND(6, 96, 120),
  })),

  // C49 — 3-frame flip book built from shapes used elsewhere in this file,
  // because a burpee actually is a squat, a plank and a jump chained
  // together. All three share one floor line at the same height so the
  // ground doesn't jump around between frames (Burpee). The crouch and the
  // plank also face the same way - mirrored, the figure appears to spin 180
  // degrees mid-rep, which is the one thing a burpee never does.
  burpeeFlow: animatedFigure([
    stick({
      head: [58, 68], headR: 7, neck: [50, 78], hip: [40, 108],
      arms: [[[60, 96], [64, 131]]],
      legs: [[[70, 100], [62, 132]], [[62, 104], [50, 132]]],
      prop: GROUND(8, 96, 132),
    }),
    stick({
      head: [84, 72], headR: 7, neck: [76, 78], hip: [42, 104],
      arms: [[[76, 104], [76, 130]]],
      legs: [[[24, 117], [8, 130]]],
      prop: GROUND(8, 96, 132),
    }),
    stick({
      head: [50, 20], neck: [50, 30], shoulders: [[39, 35], [61, 35]], hip: [50, 68],
      arms: [[[30, 22], [24, 8]], [[70, 22], [76, 8]]],
      legs: [[[38, 86], [44, 106]], [[62, 86], [56, 106]]],
      prop: GROUND(8, 96, 132),
    }),
  ]),

  // --- Needs a chair, wall, towel, book, or bar ---

  // C50 — side view, hands on the edge of a chair behind, hips hanging in
  // front of it and the legs extended forward (Chair Tricep Dip).
  chairDip: svg(stick({
    head: [44, 58], headR: 7, neck: [50, 66], hip: [56, 98],
    arms: [[[58, 82], [68, 92]]],
    legs: [[[34, 112], [12, 128]]],
    prop: PROP('M62 92 H96 M64 92 V132 M94 92 V132') + GROUND(6, 98, 132),
  })),

  // C51 — standing with one foot up on a step, ready to drive through that
  // heel (Chair Step-Up).
  chairStepUp: svg(stick({
    head: [46, 17], neck: [46, 28], shoulders: [[34, 33], [58, 33]], hip: [46, 80],
    arms: [[[30, 52], [28, 74]], [[62, 52], [64, 74]]],
    legs: [[[40, 106], [38, 132]], [[64, 92], [68, 106]]],
    prop: PROP('M58 106 H94 M60 106 V132 M92 106 V132') + GROUND(4, 96, 132),
  })),

  // C52 — front lunge with the top of the back foot resting on a step
  // behind (Chair Split Squat).
  chairSplitSquat: svg(stick({
    head: [36, 24], headR: 7, neck: [38, 34], shoulders: [[28, 38], [48, 38]], hip: [42, 86],
    arms: [[[22, 58], [20, 80]], [[54, 58], [56, 80]]],
    legs: [[[28, 108], [24, 132]], [[64, 100], [78, 102]]],
    prop: PROP('M66 104 H96 M68 104 V132 M94 104 V132') + GROUND(4, 98, 132),
  })),

  // C53 — back flat against a wall with the thighs horizontal and the
  // shins vertical, an invisible chair (Wall Sit Hold).
  wallSit: svg(stick({
    head: [78, 32], headR: 7, neck: [80, 42], hip: [80, 84],
    arms: [[[68, 62], [58, 84]]],
    legs: [[[44, 86], [44, 132]], [[50, 90], [50, 132]]],
    prop: PROP('M88 12 V132') + GROUND(6, 94, 132),
  })),

  // C54 — standing tall with a book balanced flat on the head (Book
  // Balance Walk).
  bookWalk: svg(stick({
    head: [50, 22], neck: [50, 33], shoulders: [[38, 38], [62, 38]], hip: [50, 84],
    arms: [[[40, 58], [36, 80]], [[60, 58], [64, 80]]],
    legs: [[[45, 108], [43, 133]], [[55, 108], [57, 133]]],
    prop: PROP('M38 5 H62 V12 H38 Z') + FLOOR_STAND,
  })),

  // C55 — standing with both arms overhead gripping a towel held taut, the
  // starting position before pulling it down behind the head (Towel High
  // Pull Down).
  towelPullOverhead: svg(stick({
    head: [50, 20], neck: [50, 31], shoulders: [[38, 36], [62, 36]], hip: [50, 82],
    arms: [[[32, 24], [26, 10]], [[68, 24], [74, 10]]],
    legs: [[[45, 108], [43, 133]], [[55, 108], [57, 133]]],
    prop: FLOOR_STAND,
    extra: TOWEL(26, 10, 74, 10),
  })),

  // C56 — standing with straight arms holding a towel taut out in front at
  // shoulder height (Towel Front Raise).
  towelPull: svg(stick({
    ...STAND_FRONT,
    arms: [[[34, 42], [26, 54]], [[66, 42], [74, 54]]],
    legs: LEGS_FRONT,
    prop: FLOOR_STAND,
    extra: TOWEL(26, 54, 74, 54),
  })),

  // C57 — 3-frame flip book: the taut towel traced through a big slow
  // circle, low on one side, overhead, then low on the other (Towel Arm
  // Circles). It shared a static figure with Towel Front Raise before,
  // which made the two indistinguishable and showed no circle at all.
  towelCirclesFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[32, 44], [20, 58]], [[62, 44], [52, 70]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
      extra: TOWEL(20, 58, 52, 70, 5),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[34, 24], [26, 10]], [[66, 24], [74, 10]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
      extra: TOWEL(26, 10, 74, 10),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[38, 44], [48, 70]], [[68, 44], [80, 58]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
      extra: TOWEL(48, 70, 80, 58, 5),
    }),
  ]),

  // C58 — 2-frame flip book: the taut towel held up and out to one side,
  // then pulled down and across the body toward the opposite hip (Towel
  // Straight-Arm Pull). The pull travels from one place to another, so a
  // single static frame could never show it.
  towelPullAcrossFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[42, 26], [46, 10]], [[68, 28], [84, 18]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
      extra: TOWEL(46, 10, 84, 18, 5),
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[32, 44], [22, 62]], [[54, 50], [44, 78]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
      extra: TOWEL(22, 62, 44, 78, 5),
    }),
  ]),

  // C59 — hanging from an overhead bar with straight arms and the
  // shoulders relaxed, feet clear of the floor (Dead Hang). The bar is
  // drawn as scenery so it doesn't read as part of the arms.
  deadHang: svg(stick({
    head: [50, 36], neck: [50, 46], shoulders: [[38, 48], [62, 48]], hip: [50, 92],
    arms: [[[36, 30], [36, 14]], [[64, 30], [64, 14]]],
    legs: [[[46, 114], [44, 134]], [[54, 114], [56, 134]]],
    prop: PROP('M16 12 H84 M20 12 V4 M80 12 V4'),
  })),

  // C60 — 2-frame flip book on the same bar: the straight-armed hang, then
  // pulled up with the elbows driven down and back and the chin at the bar
  // (Pull-Up).
  pullUpFlow: animatedFigure([
    stick({
      head: [50, 36], neck: [50, 46], shoulders: [[38, 48], [62, 48]], hip: [50, 92],
      arms: [[[36, 30], [36, 14]], [[64, 30], [64, 14]]],
      legs: [[[46, 114], [44, 134]], [[54, 114], [56, 134]]],
      prop: PROP('M16 12 H84 M20 12 V4 M80 12 V4'),
    }),
    stick({
      head: [50, 28], neck: [50, 38], shoulders: [[38, 40], [62, 40]], hip: [50, 84],
      arms: [[[28, 34], [36, 14]], [[72, 34], [64, 14]]],
      legs: [[[46, 106], [44, 128]], [[54, 106], [56, 128]]],
      prop: PROP('M16 12 H84 M20 12 V4 M80 12 V4'),
    }),
  ]),

  // C61 — seen from overhead, on hands and knees with the knees spread
  // wide and the hips rocking back (Frog Sit Opener). Overhead because
  // "knees wide" is the entire exercise and a side view hides it
  // completely.
  frogStretch: svg(stick({
    head: [50, 20], neck: [50, 30], shoulders: [[36, 36], [64, 36]], hip: [50, 76],
    arms: [[[30, 26], [26, 12]], [[70, 26], [74, 12]]],
    legs: [[[16, 86], [20, 116]], [[84, 86], [80, 116]]],
    prop: MAT,
  })),

  // ============================================================
  // Kickboxing (shadowboxing - no bag, no gloves). All alternate on the spot,
  // so none is a left/right pair. Built on GUARD_SIDE / GUARD_FRONT above.
  // ============================================================

  // C96 - 2-frame flip book, side view: the lead hand snapped straight out at
  // shoulder height, then the rear hand, with the torso turned in behind it
  // (Jab-Cross). In a side view both arms leave from the same neck point, so
  // what separates the cross from the jab is the lean and the rear knee
  // turning in - the push that comes from the back leg.
  jabCrossFlow: animatedFigure([
    stick({ ...GUARD_SIDE, arms: [[[64, 31], [86, 32]], GUARD_ARMS_SIDE[1]] }),
    stick({
      ...GUARD_SIDE, head: [54, 22], neck: [50, 32],
      arms: [[[52, 58], [60, 42]], [[72, 32], [92, 33]]],
      legs: [[[48, 106], [52, 133]], [[36, 106], [24, 133]]],
    }),
  ]),

  // C97 - 2-frame flip book, FRONT view: one elbow lifted out to shoulder
  // height with the fist swung across in front of the face, then the other
  // (Hooks). Front-on because a hook is a flat sideways arc, which a side view
  // collapses into a jab. The raised elbow is the tell: in guard both elbows
  // hang down.
  hookFlow: animatedFigure([
    stick({ ...GUARD_FRONT, arms: [GUARD_ARMS_FRONT[0], [[84, 36], [64, 26]]] }),
    stick({ ...GUARD_FRONT, arms: [[[16, 36], [36, 26]], GUARD_ARMS_FRONT[1]] }),
  ]),

  // C98 - 2-frame flip book, side view: knees dipped with one fist dropped
  // low in front, then risen with that fist driven up in front of the chin
  // (Uppercuts). The dip is drawn because the power comes from the legs, and
  // without it the finished punch looks almost exactly like the guard.
  uppercutFlow: animatedFigure([
    stick({
      ...GUARD_SIDE, head: [48, 31], neck: [44, 42], hip: [38, 90],
      arms: [[[44, 66], [56, 82]], [[54, 60], [60, 38]]],
      legs: [[[50, 112], [52, 133]], [[26, 112], [20, 133]]],
    }),
    stick({ ...GUARD_SIDE, arms: [[[60, 46], [62, 22]], GUARD_ARMS_SIDE[1]] }),
  ]),

  // C99 - 2-frame flip book, FRONT view: knees bent and the head ducked low to
  // one side, then to the other, hands staying up by the chin (Bob and Weave).
  // The two frames are exact mirrors with the feet pinned, so the eye reads a
  // head travelling side to side under an imaginary punch.
  bobWeaveFlow: animatedFigure([
    stick({
      head: [34, 36], neck: [38, 47], shoulders: [[28, 51], [48, 49]], hip: [46, 94],
      arms: [[[24, 64], [26, 42]], [[50, 64], [44, 40]]],
      legs: [[[32, 114], [34, 133]], [[62, 112], [66, 133]]],
      prop: FLOOR_STAND,
    }),
    stick({
      head: [66, 36], neck: [62, 47], shoulders: [[52, 49], [72, 51]], hip: [54, 94],
      arms: [[[50, 64], [56, 40]], [[76, 64], [74, 42]]],
      legs: [[[38, 112], [34, 133]], [[68, 114], [66, 133]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C100 - 2-frame flip book, side view: the kicking knee chambered high with
  // the foot tucked under it, then the leg snapped straight out in front at hip
  // height with the torso leaning back to counter it (Front Kicks). The
  // standing leg and guard are pinned.
  frontKickFlow: animatedFigure([
    stick({
      head: [44, 20], headR: 7, neck: [42, 31], hip: [40, 80],
      arms: GUARD_ARMS_SIDE,
      legs: [[[42, 106], [42, 133]], [[64, 76], [60, 100]]],
      prop: FLOOR_STAND,
    }),
    stick({
      head: [36, 21], headR: 7, neck: [36, 32], hip: [40, 80],
      arms: [[[44, 53], [54, 31]], [[40, 55], [48, 33]]],
      legs: [[[42, 106], [42, 133]], [[64, 78], [88, 76]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C101 - 2-frame flip book, FRONT view: fighting stance, then one leg swept
  // out sideways at hip height as the body leans away from it (Roundhouse
  // Kicks). Front-on because the kick travels sideways. The foot is pointed,
  // in line with the shin - it lands with the shin and instep - which is what
  // separates it from sideKickFlow's flexed, heel-first foot and steeper lean.
  // Starts from the stance rather than a raised-knee chamber: a knee lifted
  // out to the side, seen from the front, is exactly Standing Hip Opener.
  roundhouseKickFlow: animatedFigure([
    stick({
      ...GUARD_FRONT, head: [44, 17], neck: [44, 28], hip: [44, 80],
      shoulders: [[32, 33], [56, 33]],
      arms: [[[29, 50], [34, 24]], [[59, 50], [54, 24]]],
      legs: [[[40, 106], [36, 133]], [[54, 106], [60, 133]]],
    }),
    stick({
      head: [22, 24], neck: [28, 34], shoulders: [[17, 38], [40, 31]], hip: [44, 80],
      arms: [[[10, 58], [14, 80]], [[46, 53], [36, 34]]],
      legs: [[[40, 106], [36, 133]], [[68, 74], [92, 70]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C102 - 2-frame flip book, side view: both hands reaching up and out in
  // front as if taking hold of someone's shoulders, then one knee driven up
  // high with both hands pulled down to meet it (Knee Strikes).
  kneeStrikeFlow: animatedFigure([
    stick({ ...GUARD_SIDE, arms: [[[62, 28], [82, 20]], [[60, 32], [80, 24]]] }),
    stick({
      head: [38, 22], headR: 7, neck: [38, 33], hip: [42, 80],
      arms: [[[52, 50], [64, 62]], [[48, 52], [60, 64]]],
      legs: [[[40, 106], [38, 133]], [[64, 62], [58, 86]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C103 - 2-frame flip book, FRONT view: the knee drawn up high across the
  // front of the body with the foot cocked toward the target, then the heel
  // driven straight out sideways with the body leaning well away (Side Kicks).
  // Read against roundhouseKickFlow: the chamber is different, the lean is
  // steeper, and the foot is flexed upright so the heel leads.
  sideKickFlow: animatedFigure([
    stick({
      ...GUARD_FRONT, head: [44, 17], neck: [44, 28], hip: [44, 80],
      shoulders: [[32, 33], [56, 33]],
      arms: [[[29, 50], [34, 24]], [[59, 50], [54, 24]]],
      legs: [[[40, 106], [36, 133]], [[50, 58], [72, 62]]],
    }),
    stick({
      head: [12, 34], neck: [18, 42], shoulders: [[10, 50], [28, 36]], hip: [44, 80],
      arms: [[[6, 70], [10, 92]], [[36, 56], [26, 44]]],
      legs: [[[40, 106], [36, 133]], [[68, 78], [90, 76]]],
      prop: FLOOR_STAND,
      extra: BONE(90, 76, 92, 66, W.foot[0], W.foot[1]),
    }),
  ]),

  // C114 - 2-frame flip book, side view: a low crab, both hands planted behind
  // and both feet in front with the hips just off the floor; then one leg
  // kicked up with the knee bent and the opposite hand reaching across to
  // touch that foot (Crab Toe Touch). The hips sit lower than in crabHold on
  // purpose - the reference photo is a compact, low crab, and dropping the
  // hips is what lets the hand reach the foot at all.
  crabToeTouchFlow: animatedFigure([
    stick({
      head: [24, 70], headR: 7, neck: [30, 80], hip: [52, 100],
      arms: [[[27, 101], [24, 122]], [[32, 101], [29, 122]]],
      legs: [[[72, 94], [80, 122]], [[68, 96], [75, 122]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [28, 70], headR: 7, neck: [32, 82], hip: [52, 108],
      arms: [[[28, 102], [24, 122]], [[54, 82], [82, 94]]],
      legs: [[[72, 96], [80, 122]], [[70, 84], [86, 96]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C104 - 2-frame flip book, side view: the reverse tabletop, then one hand
  // lifted off the floor and swept back over the head as the chest turns up
  // (Crab Reach). Frame one is reverseTabletop's shape with the second hand
  // drawn in, because the whole move is one hand leaving the floor and a hand
  // cannot appear from nowhere between frames.
  crabReachFlow: animatedFigure([
    stick({
      head: [20, 70], headR: 7, neck: [28, 80], hip: [62, 82],
      arms: [[[24, 102], [22, 122]], [[31, 100], [29, 122]]],
      legs: [[[86, 84], [88, 122]]],
      prop: GROUND(6, 96, 124),
    }),
    stick({
      head: [22, 64], headR: 7, neck: [30, 76], hip: [62, 78],
      arms: [[[24, 100], [22, 122]], [[18, 58], [10, 40]]],
      legs: [[[86, 80], [88, 122]]],
      prop: GROUND(6, 96, 124),
    }),
  ]),

  // C105 - 2-frame flip book, front view: one knee driven up above hip height
  // with the opposite arm swung forward, then the other side (A-Skips). Frame
  // two floats the whole figure clear of the floor line, because a skip that
  // never leaves the ground is a march. The running arms, and a knee lifted
  // straight up rather than opened out, are what separate this from Standing
  // Hip Opener and Open the Gate.
  aSkipFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[30, 52], [38, 28]], [[74, 54], [82, 74]]],
      legs: [[[47, 104], [45, 127]], [[62, 58], [66, 84]]],
      prop: FLOOR_STAND,
      extra: BONE(45, 127, 40, 133, W.foot[0], W.foot[1]),
    }),
    stick({
      head: [50, 11], neck: [50, 22], shoulders: [[38, 27], [62, 27]], hip: [50, 74],
      arms: [[[26, 48], [18, 68]], [[70, 46], [62, 22]]],
      legs: [[[53, 98], [55, 121]], [[38, 52], [34, 78]]],
      prop: FLOOR_STAND,
      extra: BONE(55, 121, 60, 127, W.foot[0], W.foot[1]),
    }),
  ]),

  // C106 - 2-frame flip book, front view: a wide deep squat with both hands
  // on the floor between the feet, then one hand staying planted while the
  // other arm opens straight up and the chest turns to follow it (Deep Squat
  // Reach Upward). The hand ON THE FLOOR is the whole difference from
  // squatTwistFlow, so it has to actually reach the floor line: the torso
  // tips forward over the knees, drawn shorter because it leans toward you,
  // which is what lets an arm of normal length get there. The first drawing
  // kept the chest upright and the "planted" hand stopped at hip height.
  squatOpenReachFlow: animatedFigure([
    stick({
      head: [50, 74], neck: [50, 84], shoulders: [[40, 88], [60, 88]], hip: [50, 108],
      arms: [[[40, 110], [44, 131]], [[60, 110], [56, 131]]],
      legs: [[[26, 104], [30, 133]], [[74, 104], [70, 133]]],
      prop: FLOOR_STAND,
    }),
    stick({
      head: [56, 72], neck: [52, 84], shoulders: [[42, 90], [62, 80]], hip: [50, 108],
      arms: [[[40, 110], [44, 131]], [[64, 56], [66, 32]]],
      legs: [[[26, 104], [30, 133]], [[74, 104], [70, 133]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C107 - 3-frame flip book, front view: both arms swung from down and back,
  // out through shoulder height, to straight overhead (Front Arm Circles).
  // The arms are drawn shorter than the figure's real reach: a full-length arm
  // from a standing shoulder runs off the top of the frame, and every front-on
  // wide-arm figure here (windmillFlow) foreshortens the same way.
  frontArmCircleFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[32, 54], [26, 74]], [[68, 54], [74, 74]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[20, 30], [6, 26]], [[80, 30], [94, 26]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[26, 16], [40, 2]], [[74, 16], [60, 2]]],
      legs: LEGS_FRONT,
      prop: FLOOR_STAND,
    }),
  ]),

  // C108 - 2-frame flip book, side view: standing tall with the fingers laced
  // behind the head and the elbows wide, then hinged at the hips until the
  // back is parallel to the floor (Good Mornings). The hands stay behind the
  // head through the hinge, which is what separates it from squatFoldFlow and
  // toeTouchFlow, where the hands travel to the floor.
  goodMorningFlow: animatedFigure([
    stick({
      head: [52, 20], headR: 7, neck: [50, 31], hip: [48, 80],
      arms: [[[66, 36], [46, 24]], [[62, 40], [44, 26]]],
      legs: [[[48, 106], [46, 133]], [[54, 106], [54, 133]]],
      prop: FLOOR_STAND,
    }),
    stick({
      head: [88, 66], headR: 7, neck: [82, 74], hip: [36, 84],
      arms: [[[74, 52], [86, 58]], [[78, 54], [88, 62]]],
      legs: [[[42, 108], [44, 133]], [[36, 108], [38, 133]]],
      prop: FLOOR_STAND,
    }),
  ]),

  // C109 - 3-frame flip book, front view: the knee lifted in front, swung out
  // to the side, then carried down and back to the floor (Open the Gate) - one
  // continuous circle of the knee. Frames one and two are Standing Hip
  // Opener's two positions on purpose, since it is the same opening; the third
  // frame and the wide balancing arms are what make this the full circle
  // rather than the lift-and-hold - and it cycles at double speed, because the
  // difference between the two really is tempo: this one is whipped around,
  // the hip opener is eased around.
  openGateFlow: animatedFigure([
    stick({
      ...STAND_FRONT,
      arms: [[[20, 30], [6, 26]], [[80, 30], [94, 26]]],
      legs: [[[47, 106], [45, 133]], [[62, 58], [66, 84]]],
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[20, 30], [6, 26]], [[80, 30], [94, 26]]],
      legs: [[[47, 106], [45, 133]], [[80, 78], [82, 104]]],
      prop: FLOOR_STAND,
    }),
    stick({
      ...STAND_FRONT,
      arms: [[[20, 30], [6, 26]], [[80, 30], [94, 26]]],
      legs: [[[47, 106], [45, 133]], [[72, 98], [74, 126]]],
      prop: FLOOR_STAND,
    }),
  ], { fast: true }),

  // C110 - 2-frame flip book, front view on the shared Z_SIT legs: sitting
  // tall in the 90/90, then the torso turned toward the BACK leg and folded
  // over it, both hands to the floor, looking back over that shoulder
  // (90/90 Fold). The legs are ninetyNinetyFlow's, unchanged, so the family
  // still reads as one position; only the torso moves, which is the point.
  ninetyNinetyFoldFlow: animatedFigure([
    stick({
      head: [58, 51], neck: [56, 62], shoulders: [[46, 66], [66, 66]], hip: Z_SIT_HIP_L,
      arms: [[[40, 86], [38, 106]], [[72, 90], [78, 114]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
    stick({
      head: [20, 76], neck: [32, 84], shoulders: [[24, 74], [40, 92]], hip: Z_SIT_HIP_L,
      arms: [[[16, 96], [12, 118]], [[34, 104], [30, 122]]],
      legs: Z_SIT_LEGS_L,
      prop: Z_SIT_FLOOR,
    }),
  ]),

  // C112 - 2-frame flip book, side view: a straight-armed plank, then the
  // hips piked high with one hand off the floor reaching back to the far foot
  // (Plank Opposite Toe Touch). It replaced Cross-Body Foot Tap, which did the
  // same reach from hands and knees; one version was enough. The feet step in between
  // frames because a hand can only reach a foot in a tight pike. PLANK is
  // redrawn here with a second arm and leg so nothing appears from nowhere.
  plankToeTouchFlow: animatedFigure([
    stick({
      head: [16, 52], headR: 7, neck: [24, 58], hip: [58, 84],
      arms: [[[24, 84], [24, 110]], [[29, 84], [29, 110]]],
      legs: [[[76, 97], [92, 110]], [[72, 98], [87, 110]]],
      prop: GROUND(8, 98, 112),
    }),
    stick({
      head: [22, 86], headR: 7, neck: [34, 78], hip: [58, 50],
      arms: [[[28, 94], [24, 110]], [[48, 87], [59, 105]]],
      legs: [[[66, 78], [72, 107]], [[62, 78], [60, 108]]],
      prop: GROUND(8, 98, 112),
    }),
  ]),
};
