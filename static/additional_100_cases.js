// Ty's Small Engine Repair
// 100 Additional Mechanical Fault Cases

(() => {
  "use strict";

  const equipmentFaults = {
    "Push mower": [
      "Blocked fuel cap vent",
      "Sticking automatic choke",
      "Damaged primer bulb",
      "Oil-soaked air filter",
      "Loose ignition ground wire",
      "Worn recoil starter pawls",
      "Bent mower blade",
      "Damaged blade adapter",
      "Restricted exhaust muffler",
      "Disconnected governor linkage"
    ],

    "Riding mower": [
      "Corroded battery terminal",
      "Failed starter solenoid",
      "Faulty seat safety switch",
      "Failed PTO switch",
      "Seized deck spindle bearing",
      "Failed deck idler pulley",
      "Uneven tire pressures",
      "Clogged deck discharge",
      "Damaged transmission cooling fan",
      "Sticking parking brake linkage"
    ],

    "String trimmer": [
      "Cracked fuel pickup line",
      "Stiff carburetor metering diaphragm",
      "Disconnected throttle cable",
      "Broken clutch spring",
      "Trimmer line fused inside spool",
      "Insufficient gearbox lubricant",
      "Shorted ignition stop switch",
      "Worn recoil starter pawl",
      "Leaking primer check valve",
      "Worn drive shaft coupling"
    ],

    "Chainsaw": [
      "Excessive chain tension",
      "Pinched guide bar rails",
      "Worn drive sprocket",
      "Seized clutch drum bearing",
      "Stripped oil pump drive gear",
      "Incorrect chain depth gauges",
      "Dull chain cutters",
      "Leaking fuel impulse hose",
      "Leaking decompression valve",
      "Sawdust-blocked air filter"
    ],

    "Generator": [
      "Loose spark plug boot",
      "Failed voltage regulator",
      "Worn alternator brushes",
      "Open stator winding",
      "Open rotor field winding",
      "Tripped GFCI outlet",
      "Closed fuel shutoff valve",
      "Stuck choke linkage",
      "Faulty inverter module",
      "Detached governor spring"
    ],

    "Pressure washer": [
      "Clogged inlet strainer",
      "Blocked spray nozzle",
      "Collapsed high-pressure hose",
      "Leaking thermal relief valve",
      "Sticking pump inlet valve",
      "Worn pump discharge valve",
      "Contaminated pump oil",
      "Stuck chemical injector valve",
      "Worn unloader bypass seat",
      "Insufficient inlet water supply"
    ],

    "Go-kart": [
      "Broken throttle return spring",
      "Worn brake pads",
      "Sheared rear axle key",
      "Seized wheel bearing",
      "Worn clutch drum bearing",
      "Loose drive sprocket bolts",
      "Sticking torque converter pulley",
      "Loose engine mounting bolts",
      "Blocked fuel tank vent",
      "Worn steering tie rod end"
    ],

    "Leaf blower": [
      "Blocked intake screen",
      "Disconnected blower tube",
      "Stretched throttle cable",
      "Hardened carburetor diaphragm",
      "Clogged fuel filter",
      "Blocked spark arrestor",
      "Heat-sensitive ignition failure",
      "Frayed recoil starter rope",
      "Impeller rubbing housing",
      "Leaking fuel tank grommet"
    ],

    "Snow blower": [
      "Worn friction drive wheel",
      "Misadjusted traction cable",
      "Leaking auger gearbox",
      "Broken impeller shear fastener",
      "Seized chute deflector hinge",
      "Unevenly worn skid shoes",
      "Damaged electric starter cord",
      "Water in carburetor fuel bowl",
      "Broken auger belt tensioner spring",
      "Missing wheel axle drive pin"
    ],

    "Garden tiller": [
      "Leaking tine shaft oil seal",
      "Damaged transmission gear teeth",
      "Seized reverse idler pulley",
      "Sheared tine mounting bolt",
      "Incorrect depth stake adjustment",
      "Binding throttle linkage",
      "Stretched wheel drive cable",
      "Worn tine shaft bearing",
      "Low transmission lubricant",
      "Broken clutch return spring"
    ]
  };

  const cases = [];

  Object.entries(equipmentFaults).forEach(
    ([equipment, faults]) => {
    
