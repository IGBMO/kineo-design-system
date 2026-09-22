import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const workspaceDir = "/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok";
const SKILL_DIR = "/Users/chiemerieonyeanusi/.codex/plugins/cache/openai-primary-runtime/presentations/26.921.11914/skills/presentations";
const RUNTIME_PYTHON = "/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";
const buildDir = path.join(workspaceDir, "work", "brand-build");
const outputDir = path.join(workspaceDir, "outputs");
const FINAL_PPTX = path.join(outputDir, "Kineo_Brand_System_v1.pptx");
await fs.mkdir(buildDir, { recursive: true });
await fs.mkdir(outputDir, { recursive: true });

const FONT = "Rubik";
const C = {
  ink: "#0B1720", teal: "#007A78", mint: "#42D6C4", cyan: "#BDF2F7",
  mist: "#EAF5FF", white: "#FFFFFF", n700: "#34454F", n500: "#647681",
  n300: "#CBD7DD", n100: "#EDF4F6", n050: "#F7FAFB", protect: "#F2C56B",
  standard: "#2A6FD6", progress: "#1D7049", stability: "#6B5DD3", critical: "#C63D4F",
};

const deck = Presentation.create({ slideSize: { width: 1280, height: 720 } });

function rect(s, x, y, w, h, fill, radius = 0, line = "none", shadow) {
  return s.shapes.add({
    geometry: "rect", position: { left: x, top: y, width: w, height: h }, fill,
    line: line === "none" ? { fill: "none", width: 0 } : { style: "solid", fill: line, width: 1 },
    ...(radius ? { borderRadius: radius } : {}), ...(shadow ? { shadow } : {}),
  });
}
function ellipse(s, x, y, w, h, fill, line = "none", lineWidth = 0) {
  return s.shapes.add({ geometry: "ellipse", position: { left: x, top: y, width: w, height: h }, fill,
    line: line === "none" ? { fill: "none", width: 0 } : { style: "solid", fill: line, width: lineWidth } });
}
function line(s, x, y, w, h, color, width = 2) {
  const left = w < 0 ? x + w : x;
  const top = h < 0 ? y + h : y;
  return s.shapes.add({
    geometry: "line",
    position: {
      left,
      top,
      width: Math.abs(w),
      height: Math.abs(h),
      horizontalFlip: w < 0,
      verticalFlip: h < 0,
    },
    fill: "none",
    line: { style: "solid", fill: color, width },
  });
}
function text(s, value, x, y, w, h, size = 22, color = C.ink, bold = false, align = "left", valign = "top", font = FONT) {
  const sh = s.shapes.add({ geometry: "textbox", position: { left: x, top: y, width: w, height: h }, fill: "none", line: { fill: "none", width: 0 } });
  sh.text = value;
  sh.text.style = { typeface: font, fontSize: size, color, bold, alignment: align, verticalAlignment: valign, autoFit: "shrinkText", wrap: "square", insets: { left: 0, right: 0, top: 0, bottom: 0 } };
  return sh;
}
function pill(s, label, x, y, w, bg = C.mist, fg = C.teal) {
  rect(s, x, y, w, 34, bg, 17);
  text(s, label, x, y + 1, w, 32, 15, fg, true, "center", "middle");
}
function base(bg = C.white) {
  const s = deck.slides.add(); s.background.fill = bg; return s;
}
function header(s, titleText, kicker, num, bg = C.white, inverse = false) {
  if (bg) s.background.fill = bg;
  const ink = inverse ? C.white : C.ink;
  const muted = inverse ? C.cyan : C.n500;
  text(s, kicker.toUpperCase(), 64, 42, 820, 24, 14, muted, true);
  text(s, titleText, 64, 74, 1100, 62, 42, ink, true);
  text(s, String(num).padStart(2, "0"), 1180, 47, 36, 24, 14, muted, true, "right");
  line(s, 64, 140, 1152, 0, inverse ? "#FFFFFF33" : C.n100, 1);
}
function footer(s, inverse = false) {
  text(s, "KINEO / BRAND SYSTEM v1.0", 64, 682, 400, 18, 11, inverse ? C.cyan : C.n500, true);
  text(s, "SEPTEMBER 2026", 1010, 682, 206, 18, 11, inverse ? C.cyan : C.n500, true, "right");
}
function mark(s, x, y, size, bg = C.mint, fg = C.ink) {
  rect(s, x, y, size, size, bg, size * 0.23);
  text(s, "k", x, y - size*0.03, size, size, size*0.70, fg, true, "center", "middle");
}
function wordmark(s, x, y, size, inverse = false) {
  mark(s, x, y, size, inverse ? C.ink : C.mint, inverse ? C.mint : C.ink);
  text(s, "kineo", x + size + 18, y - 2, size*3.3, size+8, size*0.72, inverse ? C.white : C.ink, true, "left", "middle");
}
function note(s, body) { s.speakerNotes.textFrame.setText(body); }

// 1 Cover
{
  const s = base(C.ink);
  ellipse(s, 860, -130, 470, 470, "none", C.mint, 3);
  ellipse(s, 930, -70, 340, 340, "none", C.teal, 18);
  ellipse(s, 1030, 450, 320, 320, "none", C.cyan, 2);
  wordmark(s, 72, 70, 58, true);
  text(s, "Brand system", 72, 230, 760, 100, 74, C.white, true);
  text(s, "Calm clinical confidence for everyday movement", 76, 344, 690, 70, 28, C.cyan, false);
  pill(s, "v1.0 / September 2026", 76, 448, 244, C.teal, C.white);
  text(s, "A foundation for product, marketing, Canva, and Figma", 76, 522, 660, 34, 18, C.white, false);
  text(s, "KINEO", 1110, 678, 106, 18, 11, C.cyan, true, "right");
  note(s, "Source context: Kineo_2.0_Autonomous_MSK_Care.pptx; propel (1).pdf; Copy of propel.pdf. Brand concept created from the supplied product materials.");
}

// 2 Brand idea
{
  const s = base(); header(s, "Brand idea", "Foundation", 2); footer(s);
  text(s, "Kineo helps people make a safer, clearer movement decision today while they remain connected to professional care.", 64, 176, 1120, 82, 31, C.ink, true);
  const items = [
    ["CALM", "Lower anxiety through clear language, generous space, and predictable interaction.", C.mist],
    ["CREDIBLE", "Show evidence, limits, and the reason behind each recommendation.", C.cyan],
    ["HUMAN", "Encourage progress without blame, pressure, or false certainty.", "#E9F7EF"],
  ];
  items.forEach((it,i)=>{ const x=64+i*382; rect(s,x,310,350,250,it[2],24); text(s,it[0],x+24,338,300,24,15,C.teal,true); text(s,it[1],x+24,384,300,128,24,C.ink,true); });
  note(s, "Brand idea derived from the supplied product boundary: daily symptom logging, safe bounded routine selection, progress tracking, and explicit non-diagnostic limits.");
}

// 3 Product boundary
{
  const s = base(C.n050); header(s, "Product boundary", "Trust architecture", 3, C.n050); footer(s);
  const ys=270; const xs=[74,376,678,980];
  const labels=["1. CHECK IN\nPain, region, triggers", "2. SAFETY GATE\nRules can stop a session", "3. BOUNDED CHOICE\nSelect from a safe library", "4. DAILY PLAN\nExplain why and track response"];
  xs.forEach((x,i)=>{rect(s,x,ys,226,160,i===1?"#FFF2F3":C.white,20,i===1?C.critical:C.n300,"shadow-sm"); text(s,labels[i],x+20,ys+28,186,104,20,i===1?C.critical:C.ink,true); if(i<3){line(s,x+234,ys+80,55,0,C.teal,3); ellipse(s,x+281,ys+74,12,12,C.teal);}});
  pill(s,"HEALTHKIT / MOVEMENT CHECK ARE OPTIONAL CONTEXT",338,500,605,C.ink,C.white);
  text(s,"Kineo does not diagnose, prescribe medication, or invent exercises.",250,574,780,36,22,C.critical,true,"center");
  note(s, "Source: propel (1).pdf pages 9-15 and Copy of propel.pdf pages 11-19. Product boundaries include no diagnosis, medication recommendations, emergency triage by AI, or invented exercises.");
}

// 4 Audience
{
  const s=base(); header(s,"Audience and tension","People",4); footer(s);
  text(s,"People managing musculoskeletal discomfort between appointments",64,178,760,52,30,C.ink,true);
  text(s,"The core need is confidence: what can I safely do today, and what changed since yesterday?",64,250,720,70,24,C.n700,false);
  rect(s,836,174,360,400,C.ink,28);
  text(s,"CURRENT FEELING",868,210,290,22,14,C.cyan,true);
  text(s,"Uncertain",868,244,290,44,36,C.white,true);
  line(s,868,316,260,0,"#FFFFFF33",2);
  text(s,"DESIRED FEELING",868,350,290,22,14,C.cyan,true);
  text(s,"Informed and\ncapable",868,384,290,92,36,C.white,true);
  const needs=["A fast daily check-in","A plan with a clear reason","Visible progress without judgment","A clear path to professional care"];
  needs.forEach((v,i)=>{ellipse(s,68,382+i*54,24,24,C.mint); text(s,String(i+1),68,383+i*54,24,22,13,C.ink,true,"center","middle"); text(s,v,108,378+i*54,610,34,21,C.ink,i<2);});
  note(s,"Audience framing reflects the user's description and the supplied product documents. This is a wellness companion between visits, not a replacement for a clinician.");
}

// 5 Voice
{
  const s=base(C.mist); header(s,"Voice and product copy","Verbal identity",5,C.mist); footer(s);
  const colW=530;
  text(s,"USE",64,180,colW,24,15,C.teal,true); text(s,"AVOID",686,180,colW,24,15,C.critical,true);
  const good=["“Your plan is lighter today because you logged higher pain.”","“Stop this session and seek medical advice if weakness is new.”","“You completed 4 of 5 routines this week.”"];
  const bad=["“Our AI knows exactly what your body needs.”","“This exercise will fix your back pain.”","“You failed to complete your routine.”"];
  good.forEach((v,i)=>{rect(s,64,220+i*112,colW,88,C.white,16); text(s,v,84,241+i*112,colW-40,50,21,C.ink,true);});
  bad.forEach((v,i)=>{rect(s,686,220+i*112,colW,88,"#FFF4F5",16); text(s,v,706,241+i*112,colW-40,50,21,C.critical,true);});
  text(s,"Tone: plain, specific, reassuring. Explain the evidence and the limit.",64,592,1152,36,22,C.ink,true,"center");
  note(s,"Copy guidance preserves the source documents' safety and grounding requirements, including evidence-based explanations and fallback language.");
}

// 6 Logo family
{
  const s=base(); header(s,"Logo family","Identity",6); footer(s);
  rect(s,64,178,706,218,C.n050,24); wordmark(s,100,246,72,false); text(s,"PRIMARY WORDMARK",100,350,400,20,13,C.n500,true);
  rect(s,798,178,418,218,C.ink,24); wordmark(s,842,246,58,true); text(s,"INVERSE",842,350,220,20,13,C.cyan,true);
  rect(s,64,424,344,190,C.mist,24); mark(s,188,456,96,C.mint,C.ink); text(s,"APP ICON / LIGHT",64,574,344,20,13,C.n500,true,"center");
  rect(s,436,424,344,190,C.ink,24); mark(s,560,456,96,C.ink,C.mint); text(s,"APP ICON / DARK",436,574,344,20,13,C.cyan,true,"center");
  rect(s,808,424,408,190,C.white,24,C.n300); text(s,"k",917,451,190,108,86,C.teal,true,"center","middle"); text(s,"MONOGRAM / SMALL USE",808,574,408,20,13,C.n500,true,"center");
  note(s,"The logo concept is original to this brand system. The circular opening suggests movement and continuity; the K structure makes the app mark ownable at small sizes.");
}

// 7 Logo rules
{
  const s=base(C.n050); header(s,"Logo rules","Identity",7,C.n050); footer(s);
  rect(s,64,176,550,400,C.white,24,C.n300); wordmark(s,140,290,72,false);
  line(s,118,250,0,180,C.teal,1); line(s,118,250,20,0,C.teal,1); line(s,118,430,20,0,C.teal,1);
  line(s,550,250,0,180,C.teal,1); line(s,530,250,20,0,C.teal,1); line(s,530,430,20,0,C.teal,1);
  text(s,"Clear space = one half of the mark width",126,486,420,28,18,C.n700,true,"center");
  const rules=[["MINIMUM","Wordmark 96 px wide\nApp mark 24 px"],["BACKGROUND","Use white, ink, mist, or photography with strong contrast"],["NEVER","Stretch, rotate, outline, add glow, or recolor outside the palette"]];
  rules.forEach((r,i)=>{const y=184+i*134; text(s,r[0],676,y,470,20,14,i===2?C.critical:C.teal,true); text(s,r[1],676,y+32,500,72,22,C.ink,true); if(i<2)line(s,676,y+112,500,0,C.n300,1);});
  note(s,"Logo rules created for Kineo v1.0. Minimum sizes are practical starting points and should be revalidated after the final wordmark is converted to outlines.");
}

// 8 Color
{
  const s=base(); header(s,"Color foundation","Foundations",8); footer(s);
  const colors=[["INK","#0B1720",C.ink,C.white],["TEAL","#007A78",C.teal,C.white],["MINT","#42D6C4",C.mint,C.ink],["CYAN","#BDF2F7",C.cyan,C.ink],["MIST","#EAF5FF",C.mist,C.ink],["WHITE","#FFFFFF",C.white,C.ink]];
  colors.forEach((a,i)=>{const x=64+i*190; rect(s,x,188,168,250,a[2],22,a[0]==="WHITE"?C.n300:"none"); text(s,a[0],x+18,374,130,20,14,a[3],true); text(s,a[1],x+18,402,130,24,17,a[3],false);});
  text(s,"Recommended use",64,474,240,28,18,C.teal,true);
  text(s,"60% white / mist surfaces     25% ink typography     10% teal actions     5% mint and cyan accents",64,512,1120,40,22,C.ink,true);
  rect(s,64,580,1152,16,C.white,8,C.n300); rect(s,64,580,691,16,C.mist,8); rect(s,755,580,288,16,C.ink); rect(s,1043,580,115,16,C.teal); rect(s,1158,580,58,16,C.mint,8);
  note(s,"The cyan #BDF2F7 comes from the user's saved palette screenshot. The system adds ink and teal to improve recognition, hierarchy, and accessibility.");
}

// 9 Contrast + states
{
  const s=base(C.ink); header(s,"Accessible color roles","Foundations",9,C.ink,true); footer(s,true);
  const pairs=[[C.white,C.ink,"18.14:1","Primary text"],[C.white,C.teal,"5.18:1","Primary action"],[C.ink,C.cyan,"14.86:1","Informational surface"],[C.ink,C.mist,"16.42:1","Subtle surface"]];
  pairs.forEach((p,i)=>{const x=64+i*288; rect(s,x,188,258,172,p[1],20,p[1]===C.white?C.n300:"none"); text(s,"Aa",x+20,212,90,52,40,p[0],true); text(s,p[2],x+20,277,110,24,18,p[0],true); text(s,p[3],x+20,308,210,22,15,p[0],false);});
  text(s,"Readiness states",64,408,280,30,22,C.white,true);
  const states=[["PROTECT",C.protect,C.ink],["STANDARD",C.standard,C.white],["PROGRESS",C.progress,C.white],["STABILITY",C.stability,C.white],["STOP",C.critical,C.white]];
  states.forEach((a,i)=>pill(s,a[0],64+i*224,462,198,a[1],a[2]));
  text(s,"Color never carries meaning alone. Every state uses a name, icon, and plain-language explanation.",64,548,1120,44,22,C.cyan,true);
  note(s,"Contrast values calculated from WCAG relative luminance. Ink/white 18.14:1; teal/white 5.18:1; ink/cyan 14.86:1; ink/mist 16.42:1.");
}

// 10 Type
{
  const s=base(); header(s,"Typography","Foundations",10); footer(s);
  text(s,"Aa",64,176,260,160,124,C.teal,true);
  text(s,"Rubik",330,184,500,52,36,C.ink,true);
  text(s,"Brand, marketing, decks, and campaign work",330,244,620,32,21,C.n700,false);
  line(s,64,354,1152,0,C.n300,1);
  text(s,"SF Pro",64,388,300,52,36,C.ink,true);
  text(s,"Native product UI",64,446,300,28,20,C.n500,false);
  text(s,"Use SwiftUI semantic styles so Dynamic Type, language expansion, and Apple platform conventions work naturally.",380,388,800,88,24,C.ink,true);
  const scale=[["DISPLAY","48 / 56","Launch moments"],["TITLE 1","32 / 40","Screen titles"],["TITLE 2","24 / 32","Card titles"],["BODY","16 / 24","Default copy"],["CAPTION","12 / 16","Metadata only"]];
  scale.forEach((a,i)=>{const x=64+i*224; text(s,a[0],x,548,190,20,13,C.teal,true); text(s,a[1],x,576,190,24,19,C.ink,true); text(s,a[2],x,608,190,22,14,C.n500,false);});
  note(s,"Typography choice: Rubik for the brand voice and Apple's native SF Pro styles inside the iOS app. Inter is the recommended web fallback.");
}

// 11 Layout
{
  const s=base(C.n050); header(s,"Layout, spacing, and depth","Foundations",11,C.n050); footer(s);
  text(s,"4 pt base grid",64,178,330,38,28,C.ink,true);
  text(s,"Use 8 pt steps for most layout decisions. Reserve 4 pt for optical corrections and compact icon spacing.",64,228,490,88,21,C.n700,false);
  const sp=[4,8,12,16,24,32,48,64]; sp.forEach((v,i)=>{const x=64+i*64; rect(s,x,356,Math.max(10,v),Math.max(10,v),i<4?C.teal:C.mint,4); text(s,String(v),x,430,48,20,14,C.n500,true,"left");});
  rect(s,674,178,542,392,C.white,24,C.n300,"shadow-sm");
  text(s,"SURFACE RECIPE",706,210,470,22,14,C.teal,true);
  text(s,"24 px corner radius",706,256,440,30,24,C.ink,true);
  text(s,"24 px internal padding",706,302,440,30,24,C.ink,true);
  text(s,"8 px / 24 px shadow",706,348,440,30,24,C.ink,true);
  text(s,"1 px border only when the edge needs definition",706,394,440,58,22,C.n700,false);
  pill(s,"ONE PRIMARY ACTION PER SURFACE",706,492,430,C.mist,C.teal);
  note(s,"Layout tokens are included in kineo-design-tokens.json, kineo-tokens.css, and KineoTokens.swift.");
}

// 12 imagery
{
  const s=base(); header(s,"Photography, illustration, and icons","Expression",12); footer(s);
  const cols=[["PHOTOGRAPHY","Real people in ordinary spaces. Natural posture and light. Show agency, not visible distress."],["ILLUSTRATION","Use soft contour lines and body-aware motion arcs. Keep anatomy suggestive, never diagnostic."],["ICONS","Rounded 2 px strokes. Simple silhouettes. Pair safety icons with labels and action copy."]];
  cols.forEach((a,i)=>{const x=64+i*382; rect(s,x,190,350,392,i===0?C.mist:i===1?C.cyan:C.n050,24); text(s,a[0],x+24,218,300,22,14,C.teal,true); text(s,a[1],x+24,402,300,120,21,C.ink,true);});
  ellipse(s,170,255,130,130,C.white); line(s,202,310,68,-30,C.teal,5); line(s,202,310,72,54,C.teal,5);
  ellipse(s,558,248,108,108,"none",C.teal,5); ellipse(s,530,274,164,164,"none",C.mint,2);
  rect(s,1004,250,58,58,C.white,16,C.n300); text(s,"!",1004,248,58,58,34,C.critical,true,"center","middle");
  note(s,"Visual direction builds on the supplied pitch's pale blue atmosphere while adding stronger contrast and warmer human cues.");
}

// 13 controls
{
  const s=base(C.n050); header(s,"Core controls","Components",13,C.n050); footer(s);
  text(s,"Buttons",64,180,300,30,22,C.ink,true);
  pill(s,"Continue",64,232,220,C.teal,C.white); pill(s,"Not now",304,232,220,C.white,C.teal); pill(s,"Stop session",544,232,220,"#FFF0F2",C.critical);
  rect(s,784,232,220,34,C.n300,17); text(s,"Continue",784,233,220,32,15,C.n500,true,"center","middle");
  text(s,"Inputs",64,332,300,30,22,C.ink,true);
  const fields=[["Pain area","Lower back",false],["Pain score","6 of 10",true],["Optional note","What changed today?",false]];
  fields.forEach((a,i)=>{const x=64+i*360; text(s,a[0],x,378,320,20,14,a[2]?C.teal:C.n700,true); rect(s,x,408,320,66,C.white,14,a[2]?C.teal:C.n300); text(s,a[1],x+18,427,284,28,18,a[1].includes("?")?C.n500:C.ink,false);});
  text(s,"Interaction",64,534,300,30,22,C.ink,true);
  text(s,"44 px minimum touch target     150 ms press feedback     Visible focus ring     Clear loading and disabled states",64,578,1120,34,19,C.n700,true);
  note(s,"Component examples are implementation targets for Figma and SwiftUI. Follow Apple accessibility guidance for touch targets and Dynamic Type during development.");
}

// 14 cards and chips
{
  const s=base(); header(s,"Cards, chips, and explanations","Components",14); footer(s);
  rect(s,64,182,520,360,C.white,24,C.n300,"shadow-sm"); pill(s,"STANDARD",88,210,150,C.standard,C.white); text(s,"68",88,270,180,76,64,C.ink,true); text(s,"Today’s readiness",280,282,260,32,24,C.ink,true);
  line(s,88,370,452,0,C.n100,1); text(s,"What’s shaping this",88,396,260,24,16,C.n500,true); pill(s,"Sleep below baseline",88,438,214,C.mist,C.teal); pill(s,"Movement steady",316,438,198,C.mist,C.teal);
  rect(s,622,182,594,154,C.mist,24); text(s,"EXPLANATION CARD",650,210,520,20,14,C.teal,true); text(s,"Your plan stays at standard intensity because today’s pain is similar to your recent baseline.",650,248,520,62,22,C.ink,true);
  rect(s,622,362,594,180,"#FFF8E8",24); text(s,"SAFETY CARD",650,390,520,20,14,"#A6660A",true); text(s,"New weakness needs professional review. Kineo will pause routines for this session.",650,426,520,64,22,C.ink,true); pill(s,"View next steps",650,500,190,"#A6660A",C.white);
  note(s,"Card patterns reflect the supplied Trends and Safety Gate descriptions. Copy is illustrative and does not add medical claims.");
}

// 15 states
{
  const s=base(C.ink); header(s,"Readiness and safety states","Components",15,C.ink,true); footer(s,true);
  const st=[["PROTECT",C.protect,C.ink,"Lower intensity and prioritize comfort."],["STANDARD",C.standard,C.white,"Continue at a familiar level."],["PROGRESS",C.progress,C.white,"A small increase may be appropriate."],["STABILITY",C.stability,C.white,"Keep the current plan consistent."]];
  st.forEach((a,i)=>{const x=64+i*288; rect(s,x,184,258,236,a[1],24); text(s,a[0],x+22,210,214,22,14,a[2],true); text(s,String(42+i*16),x+22,252,214,60,48,a[2],true); text(s,a[3],x+22,326,214,64,18,a[2],true);});
  rect(s,64,468,1152,118,"#34141A",22,C.critical); text(s,"STOP",88,494,120,22,14,"#FFB6C1",true); text(s,"Pause the routine and explain the next safe action. Never hide this state behind a score.",88,528,1060,36,22,C.white,true);
  note(s,"Readiness labels originate in the supplied technical documents. Stability appears in the proposed Trends visualization; Stop is reserved for deterministic Safety Gate outcomes.");
}

// 16 data visualization
{
  const s=base(C.n050); header(s,"Data visualization","Patterns",16,C.n050); footer(s);
  rect(s,64,178,760,410,C.white,24,C.n300);
  text(s,"14-day readiness pattern",92,206,460,30,22,C.ink,true); text(s,"Your plan changed as sleep and movement changed.",92,244,590,26,17,C.n500,false);
  [0,1,2,3].forEach(i=>line(s,112,318+i*60,660,0,C.n100,1));
  const pts=[[120,450],[165,430],[210,462],[255,410],[300,394],[345,425],[390,388],[435,370],[480,402],[525,376],[570,350],[615,365],[660,336],[705,318]];
  for(let i=0;i<pts.length-1;i++) line(s,pts[i][0],pts[i][1],pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1],C.teal,4);
  pts.forEach(p=>ellipse(s,p[0]-5,p[1]-5,10,10,C.white,C.teal,3));
  text(s,"Mon",108,520,80,20,13,C.n500,false); text(s,"Today",650,520,80,20,13,C.n500,true,"right");
  text(s,"RULES",866,188,310,22,14,C.teal,true);
  const rules=["Start with the user question","Label axes and time windows","Explain why a mode changed","Use color plus text","Avoid pseudo-clinical precision"];
  rules.forEach((v,i)=>{ellipse(s,870,234+i*62,22,22,C.mint); text(s,"✓",870,234+i*62,22,20,13,C.ink,true,"center","middle"); text(s,v,906,230+i*62,280,32,19,C.ink,true);});
  note(s,"Pattern based on the supplied Trends tab concept: current readiness, history, adherence, and a plain-language weekly explanation.");
}

// 17 today screen
{
  const s=base(); header(s,"Today screen concept","Product pattern",17); footer(s);
  rect(s,64,180,720,420,C.mist,28);
  // phone
  rect(s,220,196,292,390,C.ink,42); rect(s,232,208,268,366,C.n050,34); rect(s,326,218,80,10,C.ink,5);
  text(s,"Good morning",252,250,210,24,15,C.n500,false); text(s,"How are you moving today?",252,278,220,54,24,C.ink,true);
  rect(s,252,348,228,92,C.white,18,C.n300); text(s,"Pain score",270,364,120,18,13,C.n500,true); text(s,"6",270,390,42,36,30,C.ink,true); text(s,"/ 10",312,400,60,20,14,C.n500,false); pill(s,"Check in",252,470,228,C.teal,C.white);
  text(s,"The first screen asks for one clear decision.",838,204,350,64,28,C.ink,true);
  const rs=["Keep the check-in under one minute","Ask only for information used today","Run safety rules before showing a plan","Explain optional HealthKit access before the system prompt"];
  rs.forEach((v,i)=>{text(s,String(i+1).padStart(2,"0"),838,304+i*62,34,24,15,C.teal,true); text(s,v,890,300+i*62,300,44,19,C.n700,true);});
  note(s,"Conceptual screen derived from the supplied Today flow. This is a design direction, not a representation of the current repository UI.");
}

// 18 Plan and Trends
{
  const s=base(C.n050); header(s,"Plan and Trends concepts","Product pattern",18,C.n050); footer(s);
  const phone=(x,titleText)=>{rect(s,x,180,286,420,C.ink,40);rect(s,x+12,192,262,396,C.white,32);rect(s,x+104,202,78,10,C.ink,5);text(s,titleText,x+30,238,220,28,22,C.ink,true);};
  phone(90,"Today’s plan"); pill(s,"STANDARD",120,286,132,C.standard,C.white); text(s,"6 min",120,338,100,38,30,C.ink,true); text(s,"Gentle lower-back mobility",120,386,210,48,18,C.ink,true); rect(s,120,450,226,74,C.mist,16); text(s,"1  Pelvic tilt\n2  Knee sway",138,466,190,44,16,C.ink,true); pill(s,"Start routine",120,540,226,C.teal,C.white);
  phone(446,"Trends"); text(s,"Readiness",476,286,190,20,14,C.n500,true); line(s,480,412,180,-84,C.teal,4); [0,1,2,3].forEach(i=>ellipse(s,476+i*60,408-i*27,10,10,C.white,C.teal,3)); text(s,"78%",476,446,120,46,38,C.ink,true); text(s,"routine completion",476,492,180,22,14,C.n500,false); rect(s,476,532,200,34,C.mist,12); text(s,"Improving this week",476,533,200,32,14,C.teal,true,"center","middle");
  text(s,"Shared product pattern",792,198,390,34,25,C.ink,true); text(s,"Plan tells the user what to do now. Trends explains what changed over time. Both keep the reason close to the recommendation.",792,252,390,130,22,C.n700,true);
  pill(s,"PLAN = ACTION",792,430,180,C.teal,C.white); pill(s,"TRENDS = EVIDENCE",792,480,224,C.mist,C.teal);
  note(s,"Conceptual screens derived from the Plan and Trends descriptions and prototype screenshots in propel (1).pdf and Copy of propel.pdf.");
}

// 19 Setup
{
  const s=base(); header(s,"Canva and Figma setup","Activation",19); footer(s);
  const steps=[["01","FOUNDATIONS","Upload logo variants, add palettes, and create type styles."],["02","VARIABLES","Create primitive tokens first, then semantic aliases."],["03","COMPONENTS","Build buttons, fields, status chips, cards, navigation, and feedback."],["04","PUBLISH","Name the library Kineo Core v1 and document each component."]];
  steps.forEach((a,i)=>{const y=178+i*104; text(s,a[0],64,y,52,28,18,C.teal,true); text(s,a[1],130,y,224,28,18,C.ink,true); text(s,a[2],370,y,800,54,21,C.n700,false); if(i<3)line(s,64,y+80,1152,0,C.n100,1);});
  rect(s,64,596,1152,42,C.ink,21); text(s,"File structure: 00 Cover   01 Foundations   02 Components   03 Patterns   04 Screens   99 Archive",64,597,1152,40,16,C.white,true,"center","middle");
  note(s,"Detailed setup checklist is included in Kineo_Brand_Kit_Setup.md. Figma variables should distinguish primitive values from semantic aliases.");
}

// 20 Handoff
{
  const s=base(C.ink); header(s,"Developer handoff","Activation",20,C.ink,true); footer(s,true);
  text(s,"What ships with v1",64,180,480,40,28,C.white,true);
  const files=["Kineo_Brand_System_v1.pptx / .pdf","kineo-design-tokens.json","KineoTokens.swift","kineo-tokens.css","brand-assets/*.svg and *.png","Kineo_Brand_Kit_Setup.md"];
  files.forEach((v,i)=>{ellipse(s,68,244+i*52,18,18,C.mint); text(s,"✓",68,244+i*52,18,16,11,C.ink,true,"center","middle"); text(s,v,100,239+i*52,500,32,18,C.white,true);});
  rect(s,680,178,536,360,C.white,28); text(s,"SAFE REPO WORKFLOW",712,210,470,22,14,C.teal,true);
  const g=["Clone the repository","Create design/kineo-brand-refresh","Open .xcworkspace if present","Run before editing","Commit small changes","Open a pull request"];
  g.forEach((v,i)=>{text(s,String(i+1),712,252+i*43,24,24,14,C.white,true,"center","middle"); ellipse(s,707,249+i*43,30,30,C.teal); text(s,String(i+1),707,251+i*43,30,26,13,C.white,true,"center","middle"); text(s,v,754,248+i*43,410,30,18,C.ink,true);});
  text(s,"Next input needed: the GitHub repository URL and current app screenshots.",64,594,1152,40,22,C.cyan,true,"center");
  note(s,"Handoff includes standalone tokens and setup guidance. The repository was not cloned because no URL or repository access was supplied.");
}

const stagingDir = path.join(workspaceDir, ".codex-finalizer");
await fs.mkdir(stagingDir, { recursive: true });
const candidatePath = path.join(stagingDir, "kineo-brand-candidate.pptx");
await (await PresentationFile.exportPptx(deck)).save(candidatePath);

const { finalizePresentation } = await import(pathToFileURL(path.join(SKILL_DIR, "container_tools/artifact_tool_utils.mjs")).href);
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath: FINAL_PPTX,
  pythonExecutable: RUNTIME_PYTHON,
  integrityValidatorPath: path.join(SKILL_DIR, "container_tools/inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(SKILL_DIR, "container_tools/inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-heading-fit"],
  explicitTotalSlideCount: 20,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  fontPolicy: { basis: "design", families: [FONT] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(stagingDir, "Kineo_Brand_System_v1-final.validation.json"),
});
console.log(JSON.stringify(result, null, 2));
