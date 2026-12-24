// Repository of calisthenics/mobility exercises — the counterpart to
// js/poses.js for Calisthenics mode.
//
// Most of these are drawn directly from what Markus Kneissl (@markus.moves,
// a no-gym mobility/strength coach) actually teaches — his belly-pooch
// flow (hip extensions, L-sit-to-crab, Z-lifts, scapula push-ups, W-slides),
// his shoulder routine (L-Pull/T-Raise/Y-Raise/Prone W-Rotation), his
// posture routine (Elbow Lift Hold - since dropped as too close to T-Raise -
// Collarbone Look-Up, Hands-Behind-Back
// Pull-Down - since dropped as a near-twin of Reverse Hunchback - Book Balance
// Walk), his morning mobility flow (Beast
// Kickthrough, World's Greatest Stretch, Scorpion Heel Taps, 90/90
// Switch), his bedtime hip-release flow (Lying Knee Drops, Windshield
// Wipers, and a Dead Hang — a third move from that flow, "heel-to-toe
// rock", was dropped: as described it was indistinguishable in practice
// from the other two, and the name collides with an unrelated standing
// balance drill), his towel routine (High Pull Down, Straight-Arm Pull,
// Front Raise, Arm Circles), his named strength circuit (push-ups, jump
// squats, dips, reverse lunges, wall sits), and his "5 tests for
// longevity" post (Sit-to-Stand No Hands, Single-Leg Balance, Standing
// Toe Touch — grip strength and sit-and-reach from that same list didn't
// translate to a distinct bodyweight move and were skipped). His content
// doesn't use consistent cute names — none of this is his own naming,
// including where noted below — so names/descriptions here are original,
// written for this app. A handful (Plank Hold, Mountain Climber, Couch
// Stretch, Bird Dog, Side Plank Hold, Squat Fold, Bicycle Crunches,
// Suitcase Crunches, Russian Twists, Shoulder Taps) are standard
// bodyweight staples that fit his style and content but aren't verbatim
// from a specific post. Two more (Squat and Twist, Lunge Reach and Twist)
// come from a separate source entirely — a Primal Instinct Instagram
// mobility-flow reel — plus one built from a photo of a kneeling
// toe/ankle isometric hold (Kneeling Ankle Stretch, first named Toe Flexor
// Hold after the tissue it stretches; renamed because that name told nobody
// what the exercise was, and the ankle is where it actually gets felt). Three
// more (Squat Knee Drops, Squat Hip Pulses, Squatting Heel Raise) come from a
// Markus deep-squat mobility reel; that reel's fourth move, "deep squat
// folds", is already in here as Squat Fold.
//
// A later pass (Pull-Up, Hollow Body Hold, Superman Hold, Calf Raises,
// Curtsy Lunge, Bear Crawl, Cat-Cow, Burpee) filled in gaps the library
// otherwise had no coverage for at all — pulling strength, calf/ankle
// work, lateral lunging, locomotion, a core "anti-pair" beyond Plank Hold,
// and (oddly, given how foundational it is) Cat-Cow — rather than being
// sourced from any one place; these are standard, widely-taught bodyweight
// moves. Everything else in the file is Markus's - with two renamed since:
// his "Z-lifts" are the 90/90 Hip Lift (a Z-sit is the same seated position,
// and the name meant nothing to the person using the app), and Beast
// Kickthrough is now Kick-Through, started from a plank rather than a bear.
//
// The kickboxing set (Jab-Cross, Hooks, Uppercuts, Bob and Weave, Front
// Kicks, Roundhouse Kicks, Knee Strikes, Side Kicks) is standard
// shadowboxing, chosen for cardio variety rather than taken from any one
// source: no bag, no gloves, all standing, and every move alternates on the
// spot, so none of them is a left/right pair.
//
// Crab Reach, A-Skips, Deep Squat Reach, Front Arm Circles, Good Mornings,
// Open the Gate and 90/90 Fold come from one five-minute mobility reel. Three
// of them land close to something already here and are kept deliberately
// distinct: Deep Squat Reach Upward plants a hand on the floor and reaches
// straight up, where Squat and Twist keeps both hands free and turns right
// around; Open the Gate whips the knee through a full circle where Standing
// Hip Opener eases it open and pauses there, and its figure cycles at double
// speed to say so; and 90/90 Rotate and Fold turns and folds where the other
// three 90/90s only switch sides.
//
// Schema (deliberately different from poses.js — see README):
//   id             unique string
//   name           short, memorable name (shown + spoken)
//   cue            what gets spoken and displayed
//   figure         key into FIGURES (js/figures.js)
//   surface        'standing' | 'ground' — exactly one. Whether you need a
//                  mat (ground) or just floor space (standing).
//   needsFurniture optional: true if a portable prop is required — a chair,
//                  step, towel, book, or pull-up bar — something you might not
//                  have on hand. Gated by the "I have a step, chair, or other
//                  prop" toggle. Independent of `surface`.
//   needsWall      optional: true if it's done against a wall. Kept
//                  separate from needsFurniture and NOT gated by that
//                  toggle — a wall isn't something you carry around like a
//                  chair, and assuming one's nearby is a safe bet the same
//                  way floor space is assumed for `surface: 'standing'`.
//   sided          optional: true if it's done once per side (auto-paired
//                  left/right by js/calisthenics-workout.js)
//   difficulty     optional: 'E' | 'M' | 'H' (easy, medium, hard), as rated
//                  for the person using this app. Shown in the exercise
//                  reference; the app itself doesn't use it yet.
//   group          optional: a family of near-identical moves (kicks, punches,
//                  ninety-ninety, leg-raises, push-ups, squats, slides, ...). A
//                  run deals at most ONE exercise from each group (GROUP_LIMITS,
//                  below, raises that for a group), so a session can't fill up
//                  with four kicks. A string, or a list of strings for a move
//                  that belongs to more than one group (it counts toward each).
//                  See js/calisthenics-workout.js.
//   mixedSides     optional: true if both sides are worked inside the one
//                  set, left and right mixed together as you go - the
//                  kickboxing moves. Not paired and not scheduled any
//                  differently; it exists so the exercise reference can say
//                  "Mixed" instead of "Single", which read as one side only.
//
// There's no `duration` field — unlike yoga, Calisthenics mode is
// self-paced (see README): the app shows one exercise at a time and waits
// for you to say "next", swipe, or tap a button, rather than auto-advancing
// on a timer.

window.EXERCISES = [
  // --- Standing, no equipment ---
  {
    id: 'bodyweight-squat',
    name: 'Bodyweight Squat',
    figure: 'bodyweightSquatFlow',
    surface: 'standing',
    difficulty: 'E',
    cue: 'Stand with your feet about shoulder width apart. Sit your hips back and down as if into a chair until your thighs are about level with the floor, chest up and heels down, arms reaching forward for balance. Stand back up tall and repeat.',
  },
  {
    id: 'deep-squat-hold',
    name: 'Deep Squat Hold',
    figure: 'deepSquat',
    surface: 'standing',
    group: 'squats',
    cue: 'Sink into a deep squat, feet flat on the floor, chest tall. Reach your arms forward for balance and hold.',
  },
  {
    id: 'reverse-hunchback',
    name: 'Reverse Hunchback',
    figure: 'armsBehindBackLift',
    surface: 'standing',
    difficulty: 'E',
    cue: 'Clasp your hands behind you and lift your arms, opening your chest. Great for undoing a day at the desk.',
  },
  {
    id: 'squat-knee-drops',
    name: 'Squat Knee Drops',
    figure: 'squatKneeDropFlow',
    surface: 'standing',
    difficulty: 'H',
    group: 'squats',
    cue: 'Sink into a deep squat with your feet fairly close together and your hands clasped in front of your chest. Let one knee sink in toward the floor while both feet stay flat, then bring it back up and let the other one sink. Side to side, slow and controlled.',
  },
  {
    id: 'squat-hip-pulses',
    name: 'Squat Hip Pulses',
    figure: 'squatHipPulseFlow',
    surface: 'standing',
    group: 'squats',
    cue: 'Sink into a deep squat with your arms reaching forward for balance. Press both knees out wide, then let them come back in, and keep pulsing out and in without standing up. Small range, steady pace.',
  },
  {
    id: 'jump-squat',
    name: 'Jump Squat',
    figure: 'jumpSquatFlow',
    surface: 'standing',
    cue: 'Squat down, then explode up into a jump, swinging your arms up with you. Land soft and go straight into the next one.',
  },
  {
    id: 'reverse-lunge',
    name: 'Reverse Lunge',
    figure: 'reverseLungeFlow',
    surface: 'standing',
    cue: 'Step one foot back and lower into a lunge, front knee tracking over your foot. Push through your front heel to return. Switch legs halfway through.',
  },
  {
    id: 'collarbone-look-up',
    name: 'Collarbone Look-Up',
    figure: 'collarboneLookUp',
    surface: 'standing',
    difficulty: 'E',
    cue: 'Cross one arm over and rest your fingers on the opposite collarbone, keep your ribs down, and look up and away from that hand. Alternate sides as you go. Unloads a stiff, forward-jutted neck.',
  },
  {
    id: 'single-leg-balance',
    name: 'Single-Leg Balance Hold',
    figure: 'balanceArmsOut',
    surface: 'standing',
    cue: 'Lift one foot off the floor and hold your balance, arms out for control. Once you feel steady, try closing your eyes. Switch feet halfway through.',
  },
  {
    id: 'standing-lateral-leg-raise',
    name: 'Standing Lateral Leg Raise',
    figure: 'standingLateralLegRaiseFlow',
    surface: 'standing',
    group: 'leg-raises',
    cue: 'Stand tall on one leg with your hands on your hips. Keeping both legs straight and your body upright, lift the other leg straight out to the side as high as you can without leaning, then lower it with control, not letting the foot rest between reps. Switch legs halfway through.',
  },
  {
    id: 'standing-toe-touch',
    name: 'Standing Toe Touch',
    figure: 'toeTouchFlow',
    surface: 'standing',
    cue: 'Stand tall, then fold forward from your hips and reach for your toes, keeping your knees soft. Let your head hang and breathe into it. For an even deeper stretch, grab your ankles and gently pull your chest toward your legs, or stand on a towel and pull on its ends.',
  },
  {
    id: 'squat-fold',
    name: 'Squat Fold',
    figure: 'squatFoldFlow',
    surface: 'standing',
    cue: 'From standing, fold forward and plant your hands on the floor, then bend your knees to sink into a deep squat without letting go. Straighten back up and repeat.',
  },
  {
    id: 'squat-twist',
    name: 'Squat and Twist',
    figure: 'squatTwistFlow',
    surface: 'standing',
    group: 'squats',
    cue: 'Sink into a squat and keep both hands free. Holding your hips low and square, turn your chest around to one side and sweep that arm away behind you at shoulder height, looking back past your hand as far as you can see. Come back to the middle and twist around the other way.',
  },
  {
    id: 'calf-raises',
    name: 'Calf Raises',
    figure: 'calfRaise',
    surface: 'standing',
    group: 'ankle-lifts',
    cue: 'Rise up onto the balls of your feet as high as you can, then lower with control. Small range, steady pace.',
  },
  {
    id: 'curtsy-lunge',
    name: 'Curtsy Lunge',
    figure: 'curtsyLunge',
    surface: 'standing',
    mixedSides: true,
    cue: 'Step one leg behind and across the other, like a curtsy, bending both knees. Push through your front heel to return, then curtsy with the other leg, alternating as you go.',
  },

  {
    id: 'w-slide',
    name: 'W-Slide',
    figure: 'wSlideFlow',
    surface: 'standing',
    group: 'slides',
    cue: 'Arms in a W at your sides, slide them up overhead into a Y, then back down to a W. Keep your low back settled.',
  },
  {
    id: 'l-pull',
    name: 'L-Pull',
    figure: 'lPullFlow',
    surface: 'standing',
    difficulty: 'E',
    cue: 'Elbows bent by your ribs, pull your hands back and squeeze your shoulder blades together. Slow and controlled.',
  },
  {
    id: 't-raise',
    name: 'T-Raise',
    figure: 'standingTArms',
    surface: 'standing',
    cue: 'Arms out to the sides in a T, lift them slightly and squeeze between your shoulder blades. Small, controlled range.',
  },
  {
    id: 'y-raise',
    name: 'Y-Raise',
    figure: 'standingYArms',
    surface: 'standing',
    cue: 'Arms overhead in a Y shape, lift them slightly using your lower shoulder blade muscles. Keep your neck relaxed.',
  },

  // --- Ground / mat ---
  {
    id: 'sit-to-stand',
    name: 'Sit-to-Stand, No Hands',
    figure: 'sitToStand',
    surface: 'ground',
    difficulty: 'H',
    cue: 'From sitting on the floor, cross your arms over your chest and stand straight up — no hands, no rocking. Sit back down with the same control.',
  },
  {
    id: 'plank-hold',
    name: 'Plank Hold',
    figure: 'plank',
    surface: 'ground',
    difficulty: 'E',
    cue: 'Hold a straight line from head to heels, forearms or hands under your shoulders. Keep your hips level.',
  },
  {
    id: 'extended-plank',
    name: 'Extended Plank',
    figure: 'extendedPlank',
    surface: 'ground',
    cue: 'Get into a plank, then walk your hands forward as far as you can, arms straight and reaching out in front of your head, until your body is one long, low diagonal. Keep your hips level and your core tight, and hold.',
  },
  {
    id: 'reverse-plank',
    name: 'Reverse Plank',
    figure: 'reversePlank',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Sit with your legs straight out and your hands on the floor just behind your hips, fingers toward your feet. Press into your hands and heels and lift your hips until your body is one straight line from shoulders to heels, chest facing the ceiling. Hold, without letting your hips sag.',
  },
  {
    id: 'push-up-flow',
    name: 'Push-Up',
    figure: 'pushUpFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Lower your chest toward the floor and press back up, keeping your body in one straight line.',
  },
  {
    id: 'shoulder-tap-push-up',
    name: 'Shoulder Tap Push-Ups',
    figure: 'shoulderTapPushUpFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'From a high plank, lower into a push-up and press back up. At the top, tap one hand to the opposite shoulder and put it back down, then do the next push-up and tap with the other hand. Keep your hips level the whole time.',
  },
  {
    id: 'push-up-lunge-reach',
    name: 'Push-Up Lunge Reach',
    figure: 'pushUpLungeReachFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Do a push-up. At the top, step one foot up beside your hand and lift that same hand off the floor, reaching it forward. Step back to plank, do another push-up, and switch sides each rep.',
  },
  {
    id: 'push-up-knee-forward',
    name: 'Push-Up Knee Forward',
    figure: 'pushUpKneeForwardFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Do a push-up. At the top, drive one knee forward toward your chest, keeping both hands planted and your hips low. Return that foot to plank, do another push-up, and switch legs each rep.',
  },
  {
    id: 'push-up-hips-back',
    name: 'Push-Up Hips Back (Mike Tyson)',
    figure: 'pushUpHipsBackFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Do a push-up. At the top, keep your arms straight and push your hips back toward your heels as far as you can, letting your head drop between your arms. Slide forward into the plank and do the next push-up.',
  },
  {
    id: 'russian-push-up',
    name: 'Russian Push-Up',
    figure: 'russianPushUpFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Start in a high plank. Lower into a push-up until your chest is just off the floor. From that low position, drop onto both forearms at once, letting your toes slide back a little as your body shifts back. Then press back up onto both hands together. Keep your body in one straight line.',
  },
  {
    id: 'push-up-kick-through',
    name: 'Push-Up to Kick-Through',
    figure: 'pushUpKickThroughFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Start in a high plank and do one push-up. At the top, lift one hand and the opposite foot, rotate your hips and kick that leg through underneath your body toward the side your hand came off. Bring it back to the plank, do another push-up, and kick through to the other side.',
  },
  {
    id: 'push-up-side-plank',
    name: 'Push-Up to Side Plank',
    figure: 'pushUpSidePlankFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Start in a high plank and do one push-up. At the top, shift your weight onto one hand and roll your whole body open to the side, reaching the other arm straight up toward the ceiling as your feet roll onto their edges. Roll back down to the plank, do another push-up, and open to the other side.',
  },
  {
    id: 'crawl-position-push-up',
    name: 'Crawl Position Push-Up',
    figure: 'crawlPushUpFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'Get into a crawl position on your hands and feet with your hips high and your knees pulled forward toward your elbows, hovering just off the floor. Bend your elbows and lower your head toward the floor between your hands, keeping your knees off the ground, then press back up.',
  },
  {
    id: 'plank-opposite-toe-touch',
    name: 'Plank Opposite Toe Touch',
    figure: 'plankToeTouchFlow',
    surface: 'ground',
    cue: 'Start in a high plank, arms straight and body in one line. Pike your hips up and reach one hand back to touch the opposite foot, letting your hands and feet draw a little closer together so you can reach it. Return to the plank and touch with the other hand, alternating as you go.',
  },
  {
    id: 'crab-hold',
    name: 'Crab Hold',
    figure: 'reverseTabletop',
    surface: 'ground',
    cue: 'Sit with your knees bent and feet flat, hands on the floor behind you with your fingers toward your feet. Press your hips up until they are level with your knees and your body forms a flat table. Squeeze your glutes and hold.',
  },
  {
    id: 'crab-hold-leg-lift',
    name: 'Crab Hold, Leg Lift',
    figure: 'crabLegLiftFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    cue: 'Get into a crab hold: knees bent, feet flat, hands behind you with fingers toward your feet, hips up level with your knees. Lift one foot, knee bent, and press it toward the ceiling, keeping your hips level. Lower it and alternate. The harder crab hold.',
  },
  {
    id: 'bear-to-crab',
    name: 'Bear to Crab',
    figure: 'bearToCrabFlow',
    surface: 'ground',
    cue: 'Start in a bear, on hands and feet with your knees hovering just off the floor. Lift one hand and turn through onto your back into a crab with your hips up, then turn back into the bear. Alternate the direction you turn each time.',
  },
  {
    id: 'pike-push-up',
    name: 'Pike Push-Ups',
    figure: 'pikePushUpFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'push-ups',
    cue: 'From a plank, walk your feet in and lift your hips high into an upside-down V. Bend your elbows to lower the top of your head toward the floor between your hands, then press back up, keeping your hips high throughout.',
  },
  {
    id: 'spiderman-push-up',
    name: 'Spiderman Push-Ups',
    figure: 'spidermanPushUpFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'push-ups',
    cue: 'Do a push-up, and as you lower, draw one knee out to the side and up toward that same elbow. Press back up as the leg returns, and switch sides each rep.',
  },
  {
    id: 'wide-push-up',
    name: 'Wide Push-Ups',
    figure: 'widePushUpFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'push-ups',
    cue: 'Set your hands well wider than your shoulders and do a push-up, lowering your chest between your hands with your body in one straight line. Press back up with control.',
  },
  {
    id: 'mountain-climber',
    name: 'Mountain Climber',
    figure: 'mountainClimber',
    surface: 'ground',
    cue: 'From a plank, drive your knees toward your chest one at a time, at a quick and steady pace.',
  },
  {
    id: 'side-mountain-climber-to-stand',
    name: 'Side Mountain Climber to Stand',
    figure: 'sideMountainClimberStandFlow',
    surface: 'ground',
    cue: 'Start in a beast. Drive one knee up and out wide, planting that foot outside the same-side hand like a mountain climber stepping wide. Press through your feet and stand all the way up, then squat back down to the floor and repeat with the other leg, alternating.',
  },
  {
    id: 'worlds-greatest-stretch',
    name: "World's Greatest Stretch",
    figure: 'worldsGreatestFlow',
    surface: 'ground',
    cue: 'From a deep kneeling lunge, front foot planted and back knee down, place both hands inside your front foot. Rotate and reach the arm on your front-foot side straight up, following it with your eyes. Move slowly. Switch sides halfway through.',
  },
  {
    id: 'couch-stretch',
    name: 'Couch Stretch',
    figure: 'couchStretch',
    surface: 'ground',
    needsWall: true,
    difficulty: 'H',
    cue: 'Kneel with your back knee in the corner where the floor meets a wall, that shin running up the wall. Plant your other foot forward, knee bent about 90 degrees. Sink your hips, squeeze the back glute, and bring your chest upright. Hold, then switch sides halfway through.',
  },
  {
    id: 'bird-dog',
    name: 'Bird Dog',
    figure: 'birdDog',
    surface: 'ground',
    cue: 'From hands and knees, reach one arm forward and extend the opposite leg back. Keep your hips level and steady, alternating sides each rep.',
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    figure: 'gluteBridge',
    surface: 'ground',
    cue: 'Lie on your back, feet flat, and lift your hips toward the ceiling, squeezing your glutes at the top.',
  },
  {
    id: 'single-leg-glute-bridge',
    name: 'Single-Leg Glute Bridge',
    figure: 'singleLegBridgeFlow',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Lie on your back with one foot flat on the floor, knee bent, and the other leg pointing straight up at the ceiling, arms by your sides. Drive through the planted heel and lift your hips until they line up with your shoulders and knee, then lower with control. Switch legs halfway through.',
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    figure: 'deadBug',
    surface: 'ground',
    difficulty: 'E',
    cue: 'Lie on your back, arms up and knees bent to 90 degrees. Slowly extend one arm and the opposite leg, then switch.',
  },
  {
    id: 'side-plank',
    name: 'Side Plank Hold, Elbow',
    figure: 'sidePlank',
    surface: 'ground',
    cue: 'Prop up on one forearm with your body in a straight line, hips lifted. Reach your top arm toward the ceiling. Switch sides halfway through.',
  },
  {
    id: 'side-plank-hand',
    name: 'Side Plank Hold, Hand',
    figure: 'sidePlankHand',
    surface: 'ground',
    difficulty: 'H',
    group: 'hand-side-planks',
    cue: 'Prop up on one hand, arm straight under your shoulder, body in a straight line and hips lifted. Reach your top arm toward the ceiling. This is the harder side plank. Switch sides halfway through.',
  },
  {
    id: 'side-curl',
    name: 'Side Curl',
    figure: 'sideCurlFlow',
    surface: 'ground',
    sided: true,
    cue: 'Lie on your side, propped up on your forearm with the elbow under your shoulder, feet stacked and your top hand behind your head. Keeping your feet on the floor, press through your forearm and lift your hips up off the floor as high as they will go, then lower them back down with control.',
  },
  {
    id: 'side-plank-leg-shift',
    name: 'Side Plank with Leg Shift',
    figure: 'sidePlankLegShiftFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'hand-side-planks',
    cue: 'Get into a one-arm side plank: hand under your shoulder, arm straight, hips high, bottom leg out wide. Keeping your hips up, swing your top foot back behind your bottom knee, then forward in front of it, tapping the floor. Slow and balanced. Switch sides halfway through.',
  },
  {
    id: 'kneeling-rest',
    name: "Child's Pose",
    figure: 'kneelingRest',
    surface: 'ground',
    difficulty: 'E',
    cue: 'Sit back onto your heels and fold forward, arms stretched out or resting by your sides. A good reset between rounds.',
  },
  {
    id: 'frog-sit-opener',
    name: 'Frog Sit Opener',
    figure: 'frogStretch',
    surface: 'ground',
    cue: 'On hands and knees, spread your knees wide and rock your hips slowly back and forward, opening through your hips.',
  },
  {
    id: 'butterfly-rock',
    name: 'Butterfly Rock',
    figure: 'butterflySit',
    surface: 'ground',
    group: 'butterflies',
    cue: 'Sit with the soles of your feet together, knees out. Gently rock side to side with a steady, easy breath.',
  },
  {
    id: 'seated-scapular-slides',
    name: 'Seated Scapular Slides',
    figure: 'seatedScapSlideFlow',
    surface: 'ground',
    group: 'slides',
    cue: 'Sit cross-legged and tall, arms out to the sides with your elbows bent and palms forward. Slide your arms straight up overhead, reaching tall without letting your ribs flare or your shoulders climb toward your ears, then lower back down. Slow and controlled.',
  },
  {
    id: 'seated-toe-touch',
    name: 'Seated Toe Touch',
    figure: 'seatedToeTouchFlow',
    surface: 'ground',
    cue: 'Sit on the floor with your legs straight out in front of you, feet together and toes pointing up. Fold forward from your hips and reach for your toes, keeping your back long. For an even deeper stretch, grab your ankles and gently pull, or loop a towel around your feet and pull on its ends.',
  },
  {
    id: 'butt-walk',
    name: 'Butt Walk',
    figure: 'buttWalkFlow',
    surface: 'ground',
    cue: 'Sit on the floor with your legs straight out in front of you and your arms folded at your chest. Shift your weight onto one cheek and swing the opposite hip forward, then switch, walking yourself forward on your glutes. Keep your chest tall and your legs long, and take a few steps.',
  },
  {
    id: 'scapular-pushup',
    name: 'Scapular Push-Up',
    figure: 'scapPushUpFlow',
    surface: 'ground',
    cue: 'From a plank, keep your arms straight and push the floor away, letting your shoulder blades spread apart, then release.',
  },
  {
    id: 'prone-w-rotation',
    name: 'Prone W-Rotation',
    figure: 'proneWFlow',
    surface: 'ground',
    cue: 'Lie on your stomach, arms in a W shape, thumbs up toward the ceiling. Rotate one forearm up toward your ear, then the other, alternating side to side.',
  },
  {
    id: 'prone-elbow-rotation',
    name: 'Prone Elbow Rotation',
    figure: 'proneElbowRotationFlow',
    surface: 'ground',
    mixedSides: true,
    cue: 'Lie on your stomach, fingers laced behind your head, elbows wide, optionally a tennis ball in each hand. Lift one elbow up and back, turning your chest open and looking along with it, then lower it and lift the other, alternating. Slow and controlled.',
  },
  {
    id: 'tennis-ball-to-toilet-paper-roll',
    name: 'Tennis Ball to Toilet Paper Roll',
    figure: 'tennisBallRollFlow',
    surface: 'ground',
    cue: 'Lie on your stomach. Imagine holding two tennis balls. Your job is to place them onto toilet paper rolls at your 1:00 and 11:00, and then bring them to your lower back.',
  },
  {
    id: 'prone-neck-release',
    name: 'Prone Neck Release',
    figure: 'proneNeckReleaseFlow',
    surface: 'ground',
    mixedSides: true,
    cue: 'Lie on your stomach with your hands flat on the floor beside your head and your elbows out. Press your palms down to keep your shoulders away from your ears, then tip your head slowly toward one shoulder and let the tension in your neck drop. Come back to the middle and tip toward the other side.',
  },
  {
    id: 'crab-lift',
    name: 'Crab Lift',
    figure: 'crabLiftFlow',
    surface: 'ground',
    cue: 'From an L-sit, hands by your hips, press down and lift your hips up into a crab position. Lower with control and repeat.',
  },
  {
    id: 'kick-through',
    name: 'Kick-Through from Plank',
    figure: 'kickThroughFlow',
    surface: 'ground',
    cue: 'Start in a high plank. Lift one hand and the opposite foot, then rotate your hips and kick that leg through underneath your body toward the side your hand came off, keeping the other hand and foot planted. Bring it back to the plank and kick through to the other side, alternating as you go.',
  },
  {
    id: 'kick-through-from-beast',
    name: 'Kick-Through from Beast',
    figure: 'kickThroughBeastFlow',
    surface: 'ground',
    cue: 'Start in a beast, hands and feet down, knees hovering. Lift one hand and the opposite foot, rotate your hips, and kick that leg through underneath you, finishing sitting low with one hand behind you, that leg straight out and the other knee bent. Return to the beast and alternate sides.',
  },
  {
    id: 'forward-kick-through',
    name: 'Forward Kick-Through',
    figure: 'forwardKickThroughFlow',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Start in a push-up position. Bring one leg far up toward your chest and hand, then turn open and kick your other leg through forward underneath you, finishing sitting low with one hand behind you, that leg straight out and your first knee bent. Return and alternate legs.',
  },
  {
    id: 'mountain-climber-kick-through',
    name: 'Mountain Climbers to Kick-Through',
    figure: 'mountainClimberKickThroughFlow',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Start in a high plank. Drive one knee in toward your chest, then the other, quick and light. Then lift one hand and the opposite foot and kick that leg through underneath you. Return to the plank, do two more mountain climbers, and kick through to the other side.',
  },
  {
    id: 'shoulder-tap-kick-through',
    name: 'Shoulder Tap to Kick-Through',
    figure: 'shoulderTapKickThroughFlow',
    surface: 'ground',
    cue: 'Start in a high plank. Tap one hand to the opposite shoulder, then keep that hand up and kick the leg on the other side through underneath your body toward the side your hand came off. Bring it back to the plank, tap with the other hand, and kick through the other way.',
  },
  {
    id: 'scorpion-heel-taps',
    name: 'Scorpion Heel Taps',
    figure: 'scorpionTwist',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Lie on your stomach, arms out to the sides. Swing one heel as far as you can, up and across towards the hand, then reset. Switch sides halfway through.',
  },
  {
    id: 'ninety-ninety-switch',
    name: '90/90 Switch',
    figure: 'ninetyNinetyFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'ninety-ninety',
    cue: 'Sit tall with both knees bent at 90 degrees, one leg in front of you and the other out to the side behind you, hands on the floor for support. Lift your knees and swing them over to the other side, turning your chest with them so your whole torso rotates 90 degrees to face the new front leg.',
  },
  {
    id: 'ninety-ninety-overhead',
    name: '90/90 Switch, Arms Overhead',
    figure: 'ninetyNinetyOverheadFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'ninety-ninety',
    cue: 'Sit tall with both knees bent and your arms stretched straight overhead, hands clasped. Swing your knees from one side to the other without putting a hand down, keeping your chest lifted the whole time.',
  },
  {
    id: 'ninety-ninety-hip-lift',
    name: '90/90 Hip Lift',
    figure: 'ninetyNinetyHipLiftFlow',
    surface: 'ground',
    difficulty: 'H',
    group: 'ninety-ninety',
    cue: 'Sit in a 90/90: one shin across the floor in front, the other leg out behind you, both knees bent square, hands on hips. Squeeze your glutes and drive your hips up and forward until you are kneeling tall, then sit back down with control. Switch sides halfway through.',
  },
  {
    id: 'lying-knee-drops',
    name: 'Lying Knee Drops',
    figure: 'kneeDropsFlow',
    surface: 'ground',
    cue: 'Lie on your back, knees bent and together. Slowly let your knees fall open, then draw them back to center.',
  },
  {
    id: 'windshield-wipers',
    name: 'Windshield Wipers',
    figure: 'windshieldWiperFlow',
    surface: 'ground',
    cue: 'Lie on your back, knees bent and together. Slowly sway both knees side to side like a windshield wiper.',
  },
  {
    id: 'bicycle-crunches',
    name: 'Bicycle Crunches',
    figure: 'bicycleFlow',
    surface: 'ground',
    cue: 'Lie on your back, hands behind your head. Bring one elbow toward the opposite knee while extending the other leg, then switch — a steady pedaling motion.',
  },
  {
    id: 'suitcase-crunches',
    name: 'Suitcase Crunches',
    figure: 'suitcaseFlow',
    surface: 'ground',
    cue: 'Lie on your back, arms overhead and legs extended. Fold at the waist, bringing your knees and upper body up to meet in the middle like closing a suitcase, then lower with control.',
  },
  {
    id: 'russian-twists',
    name: 'Russian Twists',
    figure: 'russianTwistFlow',
    surface: 'ground',
    cue: 'Sit with your knees bent, leaning back slightly, feet lifted or resting on the floor. Rotate your torso side to side, tapping the floor beside each hip.',
  },
  {
    id: 'shoulder-taps',
    name: 'Shoulder Taps',
    figure: 'shoulderTapFlow',
    surface: 'ground',
    cue: 'From a plank, tap one hand to the opposite shoulder without letting your hips rock, then switch sides.',
  },
  {
    id: 'lunge-reach-twist',
    name: 'Lunge Reach and Twist',
    figure: 'lungeReachFlow',
    surface: 'ground',
    cue: 'From a low lunge, reach one arm forward, then rotate your torso open and sweep that arm straight back at shoulder height, following it with your eyes. Bring it forward again and repeat, slow and controlled. Switch sides halfway through.',
  },
  {
    id: 'kneeling-ankle-stretch',
    name: 'Kneeling Ankle Stretch',
    figure: 'kneelingAnkleStretch',
    surface: 'ground',
    mixedSides: true,
    group: 'ankle-stretches',
    cue: 'Kneel on one knee with the toes of that foot tucked under and the heel pointing straight up. Front foot flat, hands on the floor for balance. Sit your weight back over the tucked foot until you feel the stretch through the ball of the foot and ankle. Hold and breathe, then switch sides halfway through.',
  },
  {
    id: 'cat-cow-mobility',
    name: 'Cat-Cow',
    figure: 'catCowFlow',
    surface: 'ground',
    difficulty: 'E',
    cue: 'On hands and knees, arch your back and look up, then round your spine and tuck your chin. Slow and steady, following your breath.',
  },
  {
    id: 'hollow-body-hold',
    name: 'Hollow Body Hold',
    figure: 'hollowBodyHold',
    surface: 'ground',
    cue: 'Lie on your back, arms overhead and legs straight. Press your lower back into the floor and lift your shoulders and legs slightly off the ground. Hold.',
  },
  {
    id: 'leg-raises',
    name: 'Leg Raises',
    figure: 'legRaiseFlow',
    surface: 'ground',
    group: 'leg-raises',
    cue: 'Sit propped back on your hands with your legs straight out in front. Raise them together as high as you can, then lower them back down without letting your feet touch the floor.',
  },
  {
    id: 'leg-in-out-rotate',
    name: 'Leg In and Out and Rotate',
    figure: 'legInOutRotateFlow',
    surface: 'ground',
    mixedSides: true,
    group: 'leg-raises',
    cue: 'Sit propped back on your hands with your legs together. Pull your knees in toward your chest, then extend your legs straight out, angled about 45 degrees to one side, keeping them off the floor. Pull them back in, then extend them out to the other side, switching sides each rep.',
  },
  {
    id: 'two-leg-side-sweep',
    name: 'Two-Leg Side Sweep',
    figure: 'twoLegSweepFlow',
    surface: 'ground',
    group: 'leg-raises',
    cue: 'Sit propped back on your hands, legs straight out in front. Put a shoe or a cushion on the floor ahead of you to clear — or just pick a spot. Lift both legs together and sweep them across to one side of it, then back across to the other, keeping them straight and off the floor the whole way.',
  },
  {
    id: 'single-leg-side-sweep',
    name: 'Single-Leg Side Sweep',
    figure: 'singleLegSweepFlow',
    surface: 'ground',
    group: 'leg-raises',
    cue: 'Sit propped back on your hands, legs straight out in front. Put a shoe or a cushion on the floor ahead of you to clear — or just pick a spot. Lift one leg and sweep it across over that marker and back, alternating legs, without letting either heel touch down.',
  },
  {
    id: 'single-leg-rdl',
    name: 'Single-Leg Romanian Deadlift',
    figure: 'singleLegRdlFlow',
    surface: 'standing',
    cue: 'Stand on one leg with a soft knee. Hinge forward from the hip, letting your other leg reach straight back as your chest lowers, until your body is close to level. Keep your hips square to the floor, then squeeze the standing glute to come back up. Switch legs halfway through.',
  },
  {
    id: 'touch-the-potato',
    name: 'Touch the Potato',
    figure: 'touchPotatoFlow',
    surface: 'standing',
    cue: 'Balance on one foot and picture potatoes scattered on the floor in a circle around you. Reach out with your free foot and tap each one lightly, in front, to the side, and behind, without putting that foot down between taps. Keep a soft bend in the standing knee. Switch feet halfway through.',
  },
  {
    id: 'standing-hip-opener',
    name: 'Standing Hip Opener',
    figure: 'hipOpenerFlow',
    surface: 'standing',
    group: 'gate-openers',
    cue: 'Stand tall with your hands on your hips. Lift one knee up in front of you, then open it out to the side as slowly as you can, pausing at the end of the range before you set the foot down. Stay in control the whole way and keep the standing leg quiet. Alternate legs.',
  },
  {
    id: 'squat-and-reach',
    name: 'Squat and Reach',
    figure: 'squatReachFlow',
    surface: 'standing',
    cue: 'Sink down into a squat, reaching both arms straight up overhead as you go and keeping your chest lifted. Stand back up as your arms come down, and repeat.',
  },
  {
    id: 'lunge-crunch',
    name: 'Lunge Crunch',
    figure: 'lungeCrunchFlow',
    surface: 'standing',
    cue: 'With your hands behind your head, step one foot back into a lunge. As you stand, drive that back knee up in front of you and crunch your elbow down to meet it. Alternate legs each rep.',
  },
  {
    id: 'standing-torso-twist',
    name: 'Standing Torso Twist',
    figure: 'torsoTwistFlow',
    surface: 'standing',
    cue: 'Stand with your feet hip-width apart and your hands on your hips. Keeping your hips facing forward, turn your chest and shoulders to one side and then the other, in a smooth, steady rhythm.',
  },
  {
    id: 'single-leg-hops',
    name: 'Single-Leg Hops',
    figure: 'singleLegHopFlow',
    surface: 'standing',
    cue: 'Balance on one foot and hop in place with small, springy hops, landing softly on the ball of your foot with the knee a little bent. Switch feet halfway through.',
  },
  {
    id: 'pistol-squat-hold-45',
    name: '45-Degree Pistol Squat Hold',
    figure: 'pistolSquatHold',
    surface: 'standing',
    difficulty: 'H',
    cue: 'Stand on one leg and hold the other straight out in front of you, just off the floor. Sit your hips back until the standing knee is bent about 45 degrees, arms reaching forward for balance, and hold. The heel of your outstretched leg never touches the floor. Switch legs halfway through.',
  },
  {
    id: 'single-leg-squat-heel-touch',
    name: 'Single-Leg Squat to Heel Touch',
    figure: 'singleLegSquatHeelTouchFlow',
    surface: 'standing',
    difficulty: 'H',
    cue: 'Stand on one leg with the other held just off the floor in front of you. Sit your hips back and bend the standing knee, lowering under control until your front heel lightly touches the floor, taking no weight. Drive back up. Keep your standing heel down. Switch legs halfway through.',
  },
  {
    id: 'standing-quad-stretch',
    name: 'Standing Quad Stretch',
    figure: 'standingQuadStretch',
    surface: 'standing',
    difficulty: 'E',
    cue: 'Stand tall on one leg, bend the other knee, and hold that ankle behind you, drawing the heel toward your glute. Keep your knees close together and your hips tucked under, and reach the free arm out in front for balance. Hold, then switch legs halfway through.',
  },
  {
    id: 'wall-ankle-stretch',
    name: 'Wall Ankle Stretch',
    figure: 'wallAnkleStretch',
    surface: 'standing',
    needsWall: true,
    group: 'ankle-stretches',
    cue: 'Face a wall and set the ball of one foot up against it, heel on the floor. Keeping that heel down, drive your knee forward toward the wall until you feel the stretch through your ankle and calf. Hold, then switch feet halfway through. A step or any sturdy edge works too.',
  },
  {
    id: 'windmill',
    name: 'Windmill',
    figure: 'windmillFlow',
    surface: 'standing',
    cue: 'Stand with your feet wide and your arms straight out in a T. Rotate and fold down to touch one foot with the opposite hand, letting the other arm reach up toward the ceiling. Come back to the T and alternate sides.',
  },
  {
    id: 'kneeling-shoulder-rocks',
    name: 'Kneeling Shoulder Rocks',
    figure: 'kneelingShoulderRockFlow',
    surface: 'ground',
    cue: 'Kneel and walk your hands out wide on the floor, head relaxed down. Keeping your hands planted, slowly rock your body over to one side and then the other, easing into a stretch through each shoulder in turn.',
  },
  {
    id: 'kneeling-thoracic-rotation',
    name: 'Kneeling Thoracic Rotation',
    figure: 'kneelingThoracicRotationFlow',
    surface: 'ground',
    cue: 'Kneel, sit back toward your heels and fold forward, lacing your hands behind your head with both elbows dropping toward the floor. Open one elbow up toward the ceiling, following it with your eyes, then lower it and alternate sides.',
  },
  {
    id: 'squat-roll-hip-lift',
    name: 'Squat Roll to Hip Lift',
    figure: 'squatRollHipLiftFlow',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Squat on the balls of your feet with your heels up and your hands on the floor behind you. Roll forward, lowering your knees to the floor with your toes tucked flat underneath, then lift your hips up and forward as you open the front of your body. Roll back into the squat and repeat.',
  },
  {
    id: 'kneeling-hip-hinge',
    name: 'Kneeling Hip Hinge',
    figure: 'kneelingHipHingeFlow',
    surface: 'ground',
    cue: 'Kneel tall on both knees with the tops of your feet flat on the floor and your hips stacked over your knees. Keeping your back flat and your ribs down, push your hips back and let your chest travel forward, then squeeze your glutes to drive the hips forward and stand tall on your knees again.',
  },
  {
    id: 'reverse-nordic-curl',
    name: 'Reverse Nordic Curl',
    figure: 'reverseNordicCurlFlow',
    surface: 'ground',
    cue: 'Kneel tall with the tops of your feet flat on the floor and your arms crossed over your chest. Keeping your body in one straight line from knees to head, with no bend at the hips, lean back as far as you can control, then pull yourself upright using your thighs. Repeat for reps.',
  },
  {
    id: 'kneeling-lean-rotate',
    name: 'Kneeling Lean and Rotate',
    figure: 'kneelingLeanRotateFlow',
    surface: 'ground',
    cue: 'Kneel with your fingertips on your shoulders, elbows wide. Hinge forward from your hips with a flat back until your chest is halfway to the floor, and hold that lean. Rotate so one elbow points up and the other down, then the other way. Slow, eyes following the top elbow.',
  },
  {
    id: 'toe-squat-hold',
    name: 'Toe Squat Hold',
    figure: 'toeSquatHold',
    surface: 'standing',
    group: 'squats',
    cue: 'Squat all the way down onto the balls of your feet with your heels lifted, balancing there with your arms reaching forward and your hands off the floor. Let the stretch work through your toes and the soles of your feet. Hold and breathe.',
  },
  {
    id: 'squatting-heel-raise',
    name: 'Squatting Heel Raise',
    figure: 'squattingHeelRaiseFlow',
    surface: 'standing',
    group: ['squats', 'ankle-lifts'],
    cue: 'Sink into a deep squat with your feet flat and your arms reaching forward for balance. Lift both heels until you are up on the balls of your feet, then lower them back down with control. Stay down in the squat the whole time.',
  },
  {
    id: 'down-up-dogs',
    name: 'Down-Up Dogs',
    figure: 'downUpDogFlow',
    surface: 'ground',
    cue: 'Start with your hands and feet down and your hips pushed high into an upside-down V. Roll forward until your hips sink toward the floor and your chest lifts, then push back up. Keep flowing between the two.',
  },
  {
    id: 'superman-hold',
    name: 'Superman Hold',
    figure: 'supermanHold',
    surface: 'ground',
    cue: 'Lie on your stomach, arms reaching forward. Lift your arms, chest, and legs off the floor at the same time. Hold, then release.',
  },
  {
    id: 'bear-crawl',
    name: 'Bear Crawl',
    figure: 'bearCrawl',
    surface: 'ground',
    cue: 'On hands and feet, knees hovering just off the floor, hips low. Hold the position, or crawl forward a few steps and back.',
  },
  {
    id: 'burpee',
    name: 'Burpee',
    figure: 'burpeeFlow',
    surface: 'ground',
    difficulty: 'H',
    cue: 'Squat down and place your hands on the floor, jump or step your feet back into a plank, then jump them back in and explode up into a jump.',
  },

  // --- Needs a chair, wall, towel, or book ---
  {
    id: 'chair-dip',
    name: 'Chair Tricep Dip',
    figure: 'chairDip',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Hands on the edge of a chair behind you, lower your hips down and press back up, bending at the elbows.',
  },
  {
    id: 'chair-step-up',
    name: 'Chair Step-Up',
    figure: 'chairStepUp',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Step one foot up onto a sturdy chair or step and drive up through that heel until you are standing on it, then step down with control. Alternate legs each rep.',
  },
  {
    id: 'chair-split-squat',
    name: 'Chair Split Squat',
    figure: 'chairSplitSquat',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Rest the top of your back foot on a chair behind you, and bend your front knee into a lunge. Switch legs halfway through.',
  },
  {
    id: 'wall-sit-hold',
    name: 'Wall Sit Hold',
    figure: 'wallSit',
    surface: 'standing',
    needsWall: true,
    cue: 'Back flat against a wall, slide down until your thighs are parallel to the floor, knees at 90 degrees. Hold.',
  },
  {
    id: 'book-balance-walk',
    name: 'Book Balance Walk',
    figure: 'bookWalk',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Balance a book on your head and walk slowly and tall. A simple way to re-teach your body good alignment.',
  },
  {
    id: 'towel-high-pulldown',
    name: 'Towel High Pull Down',
    figure: 'towelPullOverhead',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Hold a towel overhead with tension between your hands, and pull it down behind your head and back up.',
  },
  {
    id: 'towel-straight-arm-pull',
    name: 'Towel Straight-Arm Pull',
    figure: 'towelPullAcrossFlow',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Hold a towel with tension, arms straight, and pull down and across your body toward one hip, alternating sides. Keep the arms locked out the whole way.',
  },
  {
    id: 'towel-front-raise',
    name: 'Towel Front Raise',
    figure: 'towelPull',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Hold a towel with tension between your hands and raise your straight arms out in front to shoulder height.',
  },
  {
    id: 'towel-arm-circles',
    name: 'Towel Arm Circles',
    figure: 'towelCirclesFlow',
    surface: 'standing',
    needsFurniture: true,
    cue: 'Hold a towel with tension between your hands and trace big, slow circles in the air, both directions.',
  },
  {
    id: 'crab-toe-touch',
    name: 'Crab Toe Touch',
    figure: 'crabToeTouchFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    cue: 'Sit low in a crab, hands planted on the floor behind you and feet flat in front, hips just off the floor. Kick one leg up with the knee bent and reach the opposite hand across to touch that foot. Set them both back down and touch with the other hand and foot, alternating as you go.',
  },
  {
    id: 'crab-leg-lift-knee-touch',
    name: 'Crab Leg Lift and Knee Touch',
    figure: 'crabLegLiftKneeTouchFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    cue: 'Get into a crab with your hands on the floor behind you, fingers toward your feet, hips lifted. Lift one foot and draw that knee toward your chest, then reach the opposite hand across and touch the knee. Put both back down and repeat with the other leg and hand, alternating.',
  },
  {
    id: 'crab-reach',
    name: 'Crab Reach',
    figure: 'crabReachFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    cue: 'Sit with your knees bent and feet flat, hands on the floor behind you, and press your hips up into a tabletop. Lift one hand and reach it back over your head, turning your chest up toward the ceiling and following the hand with your eyes. Plant it again and reach with the other hand, alternating as you go.',
  },
  {
    id: 'crab-to-twist',
    name: 'Crab to Twist',
    figure: 'crabTwistFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    cue: 'Get into a crab with your hands behind you and your hips lifted. Lift one hand and the opposite foot off the floor, then twist your chest toward the hand that is still on the ground, swinging the lifted arm across your body. Return to the crab and repeat with the other hand and foot, alternating as you go.',
  },
  {
    id: 'a-skips',
    group: 'high-knee-drills',
    name: 'A-Skips',
    figure: 'aSkipFlow',
    surface: 'standing',
    mixedSides: true,
    cue: 'Skip on the spot. Drive one knee up above hip height as you push off the ball of the other foot, swinging the opposite arm forward. Land soft and drive the other knee up. Quick, light and springy.',
  },
  {
    id: 'deep-squat-reach-upward',
    name: 'Deep Squat Reach Upward',
    figure: 'squatOpenReachFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'squats',
    cue: 'Sink into a wide, deep squat with your feet flat. Plant one hand on the floor between your feet, then open your chest and reach the other arm straight up toward the ceiling, following it with your eyes. Come back down, swap hands, and reach with the other arm.',
  },
  {
    id: 'front-arm-circles',
    name: 'Front Arm Circles',
    figure: 'frontArmCircleFlow',
    surface: 'standing',
    cue: 'Stand tall with your arms down by your sides. Swing both arms forward and all the way up overhead, brushing past your ears, then carry them back and around in one big circle. Keep your elbows straight and make the circle as big as your shoulders will allow.',
  },
  {
    id: 'good-mornings',
    name: 'Good Mornings',
    figure: 'goodMorningFlow',
    surface: 'standing',
    cue: 'Stand with your feet hip width and your hands behind your head, elbows wide. Keeping your back flat and a soft bend in your knees, push your hips back and hinge your chest forward until your torso is about parallel to the floor. Squeeze your glutes to stand back up.',
  },
  {
    id: 'open-the-gate',
    name: 'Open the Gate',
    figure: 'openGateFlow',
    surface: 'standing',
    group: 'gate-openers',
    mixedSides: true,
    cue: 'Stand tall with your arms out to the sides for balance. Drive one knee up and whip it out and around to the side in one fast circle, as if kicking a gate open, and plant the foot back down. Go straight into the other leg. This one is quick and punchy, not slow and careful.',
  },
  {
    id: 'ninety-ninety-rotate-fold',
    name: '90/90 Rotate and Fold',
    figure: 'ninetyNinetyFoldFlow',
    surface: 'ground',
    mixedSides: true,
    difficulty: 'H',
    group: 'ninety-ninety',
    cue: 'Sit in a 90/90, with one shin in front of you and the other out to the side behind you, both knees bent square. Turn your torso toward the back leg, reaching both hands to the floor beside it and looking behind you over that shoulder, then come back up tall. Switch which leg is in front halfway through.',
  },
  {
    id: 'jab-cross',
    name: 'Jab-Cross',
    figure: 'jabCrossFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'punches',
    cue: 'Stand with one foot forward, knees soft, fists up by your chin. Snap your lead hand straight out, then drive your rear hand out as you turn your hips and pivot your back foot. Bring each hand straight back to your chin. Quick and light.',
  },
  {
    id: 'hooks',
    name: 'Hooks',
    figure: 'hookFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'punches',
    cue: 'Stand with one foot forward, knees soft, fists up by your chin. Lift one elbow to shoulder height and swing that fist in a flat arc across in front of you, turning your hips with it. Back to guard, then hook with the other hand.',
  },
  {
    id: 'uppercuts',
    name: 'Uppercuts',
    figure: 'uppercutFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'punches',
    cue: 'Stand with one foot forward, fists up by your chin. Dip your knees, then drive one fist upward in front of you as if under a chin, pushing up through your legs. Back to guard, then the other hand.',
  },
  {
    id: 'bob-and-weave',
    name: 'Bob and Weave',
    figure: 'bobWeaveFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'punches',
    cue: 'Stand with your feet wide and your fists up by your chin. Bend your knees and duck your head down and across in a U shape, as if slipping under a punch, then come up on the other side. Keep your eyes forward and your hands up.',
  },
  {
    id: 'front-kicks',
    name: 'Front Kicks',
    figure: 'frontKickFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'kicks',
    cue: 'Fists up by your chin. Lift one knee high, then snap that foot straight out in front of you at hip height, pushing through the ball of your foot. Pull it back, set it down, and kick with the other leg.',
  },
  {
    id: 'roundhouse-kicks',
    name: 'Roundhouse Kicks',
    figure: 'roundhouseKickFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'kicks',
    cue: 'Stand with one foot forward and your fists up. Pivot on your standing foot and swing your other leg around sideways, striking with your shin at hip height as your body leans away. Set it down and switch legs.',
  },
  {
    id: 'knee-strikes',
    name: 'Knee Strikes',
    figure: 'kneeStrikeFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'kicks',
    cue: 'Reach both hands up in front of you as if taking hold of someone by the shoulders. Drive one knee up hard toward your chest while pulling your hands down to meet it. Set it down and drive the other knee.',
  },
  {
    id: 'side-kicks',
    name: 'Side Kicks',
    figure: 'sideKickFlow',
    surface: 'standing',
    mixedSides: true,
    group: 'kicks',
    cue: 'Fists up by your chin. Draw one knee up across your body, then push that heel straight out to the side, leaning your body away from the kick. Pull the knee back in, set it down, and switch legs.',
  },
  {
    id: 'dead-hang',
    name: 'Dead Hang',
    figure: 'deadHang',
    surface: 'standing',
    needsBar: true,
    cue: 'Hang from a sturdy bar or door-frame pull-up bar, arms straight, shoulders relaxed. Let your spine decompress.',
  },
  {
    id: 'pull-up',
    name: 'Pull-Up',
    figure: 'pullUpFlow',
    surface: 'standing',
    needsBar: true,
    cue: 'Hang from a bar with arms straight, then pull your chin up and over the bar, elbows driving down and back. Lower with control.',
  },
  {
    id: 'high-knees',
    group: 'high-knee-drills',
    name: 'High Knees',
    figure: 'highKneesFlow',
    surface: 'standing',
    cue: 'Run on the spot, driving your knees up to hip height one after the other. Stay on the balls of your feet with your chest tall, and pump your arms. Quick and steady.',
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    figure: 'jumpingJackFlow',
    surface: 'standing',
    cue: 'Start with your feet together and arms by your sides. Jump your feet out wide as you swing your arms overhead, then jump back in. Stay light on the balls of your feet.',
  },
  {
    id: 'extended-plank-side-kick',
    name: 'Extended Plank to Side Kick',
    figure: 'extendedPlankSideKickFlow',
    surface: 'ground',
    cue: 'Start in an extended plank, hands well out in front of your head. Walk your feet in, lift one hand, turn your hips and kick the opposite leg out to the side, sitting low. Return to the long plank and kick to the other side.',
  },
  {
    id: 'lizard-push-up',
    name: 'Lizard Push-Up',
    figure: 'lizardPushUpFlow',
    surface: 'ground',
    group: 'push-ups',
    cue: 'From a push-up position, step one foot up outside your hand, as far forward as you can, foot flat. Keeping your hips low, lower your chest to the floor and press back up. Switch legs halfway through.',
  },
  {
    id: 'elevated-clamshell',
    name: 'Elevated Clamshell',
    figure: 'elevatedClamshellFlow',
    surface: 'ground',
    cue: 'Lie on your side, propped on your forearm, knees bent. Press your bottom knee into the floor and lift your hips. Holding them up, raise your top leg with the knee bent, opening like a clamshell, then lower it. Switch sides halfway through.',
  },
  {
    id: 'rib-cage-expansion',
    name: 'Rib Cage Expansion',
    figure: 'ribCageExpansionFlow',
    surface: 'ground',
    cue: 'Set up in a side plank on your forearm and knees. Reach your top arm to the ceiling, then sweep it up and over your head, breathing into your ribs as they open. Bring it back as you breathe out. Switch sides halfway through.',
  },
  {
    id: 'kneeling-rock-back',
    name: 'Kneeling Rock-Back',
    figure: 'kneelingRockBackFlow',
    surface: 'ground',
    cue: 'Kneel with one foot forward and press your hips ahead to stretch the back hip. Then rock back toward your rear heel, straightening the front leg, toes up, and fold over it. Rock slowly between the two. Switch legs halfway through.',
  },
  {
    id: 'standing-butterfly-stretch',
    name: 'Standing Butterfly Stretch',
    figure: 'standingButterflyFlow',
    surface: 'standing',
    needsWall: true,
    group: 'butterflies',
    cue: 'Hold a wall or something sturdy with one hand. Lift your other leg on its own until the thigh points straight ahead, knee bent 90 degrees, then swing it open to the side. Use your free hand to press the inside of that knee open further, stretching your inner thigh. Switch sides halfway through.',
  },
  {
    id: 'ninety-ninety-back-leg-lift',
    name: '90/90 Back Leg Lift',
    figure: 'ninetyNinetyBackLegLiftFlow',
    surface: 'ground',
    group: 'ninety-ninety',
    cue: 'Sit in a 90/90, one shin across the floor in front and the other leg bent out behind you, hands down for support. Keeping your chest tall, lift the back knee and foot just off the floor, then lower them. Repeat for small, controlled lifts. Switch sides halfway through.',
  },
  {
    id: 'seated-straddle-fold',
    name: 'Seated Straddle Fold',
    figure: 'seatedStraddleFoldFlow',
    surface: 'ground',
    cue: 'Sit tall with your legs straight and spread as wide as you comfortably can, toes pointing up. Hinge forward from your hips, walking your hands out in front of you and bringing your chest down toward the floor. Hold the stretch and breathe, keeping your back long.',
  },
  {
    id: 'forearm-beast-kick-through',
    name: 'Forearm Kick-Through',
    figure: 'forearmBeastKickThroughFlow',
    surface: 'ground',
    cue: 'Start in a beast on your forearms instead of your hands, knees hovering just off the floor. Lift one arm and the opposite foot, rotate your hips, and kick that leg through underneath you, staying up on the other forearm. Return to the beast and alternate sides.',
  },
];

// How many exercises of a group one run may deal. A group not listed here is
// limited to one; the push-ups and the squats are allowed two because there are
// so many of them.
window.GROUP_LIMITS = { 'push-ups': 2, 'squats': 2 };

window.exercisesBySurface = function exercisesBySurface(surface) {
  return window.EXERCISES.filter((e) => e.surface === surface);
};
