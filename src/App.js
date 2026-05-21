import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabaseClient";

// ─────────────────────────────────────────────────────────────────────────────
// THEME
// ─────────────────────────────────────────────────────────────────────────────
const C = {
  bg:"#080C14", surface:"#0D1421", card:"#111827", card2:"#162032",
  border:"#1E2D42", borderHover:"#2A4060",
  accent:"#00D4AA", accentDim:"#00A882", accentGlow:"#00D4AA20",
  amber:"#F59E0B", amberGlow:"#F59E0B18",
  red:"#EF4444", redGlow:"#EF444418",
  blue:"#3B82F6", purple:"#8B5CF6", pink:"#F472B6", green:"#10B981",
  text:"#E2E8F0", muted:"#64748B", faint:"#1E293B", white:"#FFFFFF",
};
const FONT = "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
const MONO = "'DM Mono', 'Courier New', monospace";

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_USERS = [
  { id:"U1", email:"maria@carenote.demo",  password:"Care2026!", name:"Maria Garcia",    role:"Senior Support Worker", color:"#00D4AA", initials:"MG" },
  { id:"U2", email:"tom@carenote.demo",    password:"Care2026!", name:"Tom Burke",       role:"Support Worker",        color:"#3B82F6", initials:"TB" },
  { id:"U3", email:"sarah@carenote.demo",  password:"Care2026!", name:"Sarah Thompson",  role:"Registered Manager",    color:"#8B5CF6", initials:"ST" },
  { id:"U4", email:"priya@carenote.demo",  password:"Care2026!", name:"Priya Sharma",    role:"Support Worker",        color:"#F472B6", initials:"PS" },
];

const STAFF_LIST = [
  { id:"S1", name:"Maria Garcia",   role:"Senior Support Worker", color:"#00D4AA" },
  { id:"S2", name:"Tom Burke",      role:"Support Worker",        color:"#3B82F6" },
  { id:"S3", name:"Priya Sharma",   role:"Support Worker",        color:"#F472B6" },
  { id:"S4", name:"James Okafor",   role:"Support Worker",        color:"#F59E0B" },
  { id:"S5", name:"Sarah Thompson", role:"Registered Manager",    color:"#8B5CF6" },
];

const MOODS = ["😊","😐","😟","😴","😠","😢","🤗"];
const TAGS  = ["Wellbeing","Behaviour","Food & Fluid","Personal Care","Medication","Mobility","Activity","Health","Sleep","Risk","Skin","Communication"];
const SHIFT_TYPES = ["Early (07:00–15:00)","Late (15:00–23:00)","Night (23:00–07:00)","Long Day (07:00–19:00)","Sleep-in","On Call"];
const AVATAR_COLORS = ["#00D4AA","#3B82F6","#F59E0B","#F472B6","#A78BFA","#34D399","#FB923C","#60A5FA","#4ADE80","#E879F9"];

const INIT_RESIDENTS = [
  {
    id:"R1", name:"John Hargreaves", initials:"JH", color:"#00D4AA",
    room:"Room 4", dob:"12 Mar 1962", nhsNo:"NHS 123 456 7890",
    gp:"Dr. Sarah Okonkwo", gpPhone:"0161 234 5678",
    allergies:["Penicillin","Latex"], risks:["Falls risk","Choking risk"],
    keyWorker:"Maria Garcia",
    communication:"Verbal. May need prompting. Responds well to calm, reassuring tone.",
    emergency:"Patricia Hargreaves (wife) — 07700 900123",
    notes:[
      { id:"N1", time:"07:00", mood:"😊", author:"Maria Garcia",
        text:"John woke in good spirits this morning. Assisted with morning wash and dressed independently with minimal prompting. Ate a full bowl of porridge and a cup of tea at breakfast. Good appetite noted.",
        tags:["Personal Care","Food & Fluid"], edited:false },
      { id:"N2", time:"09:00", mood:"😊", author:"Maria Garcia",
        text:"John settled in the lounge watching morning television. Appeared calm and sociable, engaging briefly with fellow residents. No concerns noted.",
        tags:["Activity","Wellbeing"], edited:false },
      { id:"N3", time:"11:00", mood:"😟", author:"Tom Burke",
        text:"John appeared anxious and was observed pacing the hallway. Staff provided calm reassurance and gentle redirection. John settled within approximately ten minutes. A warm drink was offered and accepted.",
        tags:["Behaviour","Wellbeing"], edited:false },
      { id:"N4", time:"13:00", mood:"😊", author:"Tom Burke",
        text:"John ate a full lunch — roast chicken and vegetables. Good fluid intake throughout the morning. Appeared relaxed and content following the meal.",
        tags:["Food & Fluid"], edited:false },
    ],
    meds:[
      { id:"M1", name:"Amlodipine 5mg",     time:"08:00", route:"Oral", status:"administered", by:"Maria Garcia", note:"",                                         sig:true,  sigTime:"08:12" },
      { id:"M2", name:"Sertraline 50mg",    time:"08:00", route:"Oral", status:"administered", by:"Maria Garcia", note:"Given with breakfast.",                     sig:true,  sigTime:"08:13" },
      { id:"M3", name:"Paracetamol 500mg",  time:"12:00", route:"Oral", status:"refused",      by:"Tom Burke",    note:"John declined — stated he had no pain.",    sig:true,  sigTime:"12:05" },
      { id:"M4", name:"Amlodipine 5mg",     time:"20:00", route:"Oral", status:"pending",      by:"",             note:"",                                         sig:false, sigTime:"" },
    ],
    controlledDrugs:[
      { id:"CD1", name:"Morphine Sulfate 10mg", time:"08:00", route:"Oral", stock:28, status:"pending", adminBy:"", witnessBy:"", adminSig:false, witnessSig:false, note:"", adminTime:"" },
      { id:"CD2", name:"Lorazepam 1mg",         time:"22:00", route:"Oral", stock:14, status:"pending", adminBy:"", witnessBy:"", adminSig:false, witnessSig:false, note:"", adminTime:"" },
    ],
    incidents:[], aiHistory:[],
    carePlanData:{
      support:"Prompting", mobility:"Independent", personalCare:"Assisted",
      continence:"Continent", eating:"Prompting",
      sleep:"Generally sleeps well. Occasional early waking — check at 06:00.",
      diagnoses:"Hypertension, Depression (mild)", dnr:"Not recorded",
      capacity:"Has capacity", dols:"Not in place",
      likes:"Television, music, crossword puzzles, cup of tea",
      dislikes:"Loud environments, being rushed, crowded spaces",
      religion:"Church of England", behaviourNotes:"May pace hallway when anxious. Calm reassurance and gentle redirection effective. Offer warm drink.",
      fallsRisk:"Medium", skinRisk:"Low", nutritionRisk:"Low",
      reviewDate:"12 Jul 2026", reviewedBy:"Sarah Thompson",
      lastUpdated:"09 May 2026 08:00", lastUpdatedBy:"Maria Garcia",
      supportNeeds:"John requires verbal prompting for all personal care tasks and meal choices. He benefits from a calm, consistent routine and responds well to gentle encouragement. He is able to mobilise independently but requires monitoring on stairs.",
      howStaffSupport:"Staff should use a calm, reassuring tone at all times. Offer choices where possible to maintain dignity and autonomy. If John becomes anxious, do not rush him — sit with him, offer a warm drink, and use gentle redirection. Avoid raised voices or sudden changes to routine.",
    },
  },
  {
    id:"R2", name:"Elsie Thornton", initials:"ET", color:"#3B82F6",
    room:"Room 7", dob:"03 Jul 1948", nhsNo:"NHS 234 567 8901",
    gp:"Dr. James Patel", gpPhone:"0161 876 5432",
    allergies:["Aspirin"], risks:["Pressure sore risk","Wandering risk"],
    keyWorker:"Priya Sharma",
    communication:"Limited verbal communication. Uses picture cards and gestures. May become distressed if routine changes. Familiar music is calming.",
    emergency:"Robert Thornton (son) — 07700 900456",
    notes:[
      { id:"N5", time:"07:00", mood:"😴", author:"Priya Sharma",
        text:"Elsie appeared fatigued on waking this morning. Full personal care provided with two-carer assist as per care plan. Skin integrity check completed — no new pressure areas or concerns identified.",
        tags:["Personal Care","Skin"], edited:false },
      { id:"N6", time:"09:00", mood:"😊", author:"Priya Sharma",
        text:"Thickened porridge consumed — full portion eaten. Good fluid intake with thickened drinks as prescribed. Elsie appeared more alert following breakfast.",
        tags:["Food & Fluid"], edited:false },
      { id:"N7", time:"11:00", mood:"😊", author:"Priya Sharma",
        text:"Attended reminiscence group activity session. Elsie appeared engaged and smiled at the family photographs. Responded positively to familiar music played during the session.",
        tags:["Activity","Wellbeing"], edited:false },
    ],
    meds:[
      { id:"M5", name:"Donepezil 10mg",  time:"08:00", route:"Oral", status:"administered", by:"Priya Sharma", note:"Crushed in yoghurt per care plan agreement.", sig:true,  sigTime:"08:20" },
      { id:"M6", name:"Lactulose 10ml",  time:"08:00", route:"Oral", status:"administered", by:"Priya Sharma", note:"",                                            sig:true,  sigTime:"08:21" },
      { id:"M7", name:"Donepezil 10mg",  time:"20:00", route:"Oral", status:"pending",      by:"",             note:"",                                            sig:false, sigTime:"" },
    ],
    controlledDrugs:[], incidents:[], aiHistory:[],
    carePlanData:{
      support:"Full Support", mobility:"Hoist", personalCare:"Full Assist",
      continence:"Incontinent", eating:"Pureed",
      sleep:"Disturbed sleep pattern — overnight checks required every two hours.",
      diagnoses:"Dementia (Alzheimer's type), Dysphagia", dnr:"DNAR in place",
      capacity:"Lacks capacity", dols:"In place",
      likes:"Music (especially 1950s), flowers, looking at family photographs",
      dislikes:"Raised voices, being rushed, changes to routine",
      religion:"Methodist", behaviourNotes:"Approach slowly from the front. Speak softly and use Elsie's name. Familiar music is effective for de-escalation. Do not rush.",
      fallsRisk:"High", skinRisk:"High", nutritionRisk:"Medium",
      reviewDate:"03 Aug 2026", reviewedBy:"Dr. James Patel",
      lastUpdated:"08 May 2026 14:00", lastUpdatedBy:"Sarah Thompson",
      supportNeeds:"Elsie requires full assistance with all personal care, continence care, and transfers (hoist). She needs thickened fluids and pureed food at all times due to dysphagia. Overnight checks are required every two hours. She cannot verbalise her needs clearly and relies on staff to anticipate discomfort.",
      howStaffSupport:"Approach Elsie from the front, speak softly, and use her name. Play familiar music to help calm and orient her. Never rush personal care — allow extra time and narrate each step before doing it. For transfers, always use the hoist with two staff. If distressed, try familiar music or looking at family photos.",
    },
  },
  {
    id:"R3", name:"Raymond Osei", initials:"RO", color:"#F59E0B",
    room:"Room 12", dob:"28 Sep 1955", nhsNo:"NHS 345 678 9012",
    gp:"Dr. Liu Wei", gpPhone:"0161 543 2109",
    allergies:[], risks:["Diabetes — blood sugar monitoring required","Peripheral neuropathy"],
    keyWorker:"Tom Burke",
    communication:"Fully verbal. Prefers to be called Ray. May become frustrated if not heard — allow him to finish speaking before responding.",
    emergency:"Grace Osei (daughter) — 07700 900789",
    notes:[
      { id:"N8", time:"07:30", mood:"😊", author:"Tom Burke",
        text:"Ray in good spirits this morning. Pre-breakfast blood glucose reading 6.2 mmol/L — within target range. Ate scrambled eggs and toast with a good appetite.",
        tags:["Health","Food & Fluid"], edited:false },
      { id:"N9", time:"10:00", mood:"😐", author:"Tom Burke",
        text:"Ray reported feeling mildly dizzy. Blood pressure check carried out — reading 138/88 mmHg. Ray supported to sit comfortably. Staff remained with him for approximately twenty minutes. Symptoms resolved spontaneously.",
        tags:["Health","Wellbeing"], edited:false },
    ],
    meds:[
      { id:"M8",  name:"Metformin 500mg", time:"08:00", route:"Oral", status:"administered", by:"Tom Burke", note:"Given with breakfast as prescribed.", sig:true,  sigTime:"08:35" },
      { id:"M9",  name:"Aspirin 75mg",    time:"08:00", route:"Oral", status:"administered", by:"Tom Burke", note:"",                                     sig:true,  sigTime:"08:36" },
      { id:"M10", name:"Metformin 500mg", time:"13:00", route:"Oral", status:"pending",      by:"",          note:"",                                     sig:false, sigTime:"" },
      { id:"M11", name:"Metformin 500mg", time:"20:00", route:"Oral", status:"pending",      by:"",          note:"",                                     sig:false, sigTime:"" },
    ],
    controlledDrugs:[], incidents:[], aiHistory:[],
    carePlanData:{
      support:"Prompting", mobility:"Independent", personalCare:"Independent",
      continence:"Continent", eating:"Prompting",
      sleep:"Good sleep pattern. No overnight intervention required.",
      diagnoses:"Type 2 Diabetes Mellitus, Peripheral Neuropathy",
      dnr:"Not recorded", capacity:"Has capacity", dols:"Not in place",
      likes:"Football, reading, cooking programmes, gardening",
      dislikes:"Being patronised, being rushed, not being listened to",
      religion:"Christian (Baptist)", behaviourNotes:"Encourage independence at all times. Acknowledge frustration calmly and allow Ray to express himself fully before responding.",
      fallsRisk:"Medium", skinRisk:"Low", nutritionRisk:"Low",
      reviewDate:"28 Oct 2026", reviewedBy:"Dr. Liu Wei",
      lastUpdated:"01 May 2026 09:30", lastUpdatedBy:"Tom Burke",
      supportNeeds:"Ray requires prompting for diabetic diet adherence and blood sugar monitoring before meals and at bedtime. He is fully independent with personal care and mobility but benefits from encouragement to rest when feeling unwell. He needs reminding to check his feet daily due to peripheral neuropathy.",
      howStaffSupport:"Treat Ray as a fully capable adult — always explain what you are doing and why. Allow him to make his own choices wherever possible. If he becomes frustrated, acknowledge his feelings calmly and give him space to express himself. Remind him about blood sugar checks in a matter-of-fact, non-patronising way.",
    },
  },
];

const INIT_SHIFTS = [
  { id:"SH1", staffId:"S1", staffName:"Maria Garcia",   date:"09/05/2026", shift:"Early (07:00–15:00)", start:"07:00", end:"15:00", hours:8,   notes:"",               status:"active" },
  { id:"SH2", staffId:"S2", staffName:"Tom Burke",      date:"09/05/2026", shift:"Early (07:00–15:00)", start:"07:00", end:"15:00", hours:8,   notes:"",               status:"active" },
  { id:"SH3", staffId:"S3", staffName:"Priya Sharma",   date:"09/05/2026", shift:"Early (07:00–15:00)", start:"07:00", end:"15:00", hours:8,   notes:"",               status:"active" },
  { id:"SH4", staffId:"S4", staffName:"James Okafor",   date:"09/05/2026", shift:"Late (15:00–23:00)",  start:"15:00", end:"23:00", hours:8,   notes:"",               status:"scheduled" },
  { id:"SH5", staffId:"S5", staffName:"Sarah Thompson", date:"09/05/2026", shift:"Early (07:00–15:00)", start:"09:00", end:"17:00", hours:8,   notes:"Manager on duty",status:"active" },
];

// ─────────────────────────────────────────────────────────────────────────────
// CLAUDE AI
// ─────────────────────────────────────────────────────────────────────────────
async function callClaude(userPrompt, extraSystem = "") {
  try {
    // Calls our secure Vercel serverless function — avoids CORS issues
    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: userPrompt,
        system: extraSystem || undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `Server error ${res.status}`);
    }
    const d = await res.json();
    return d.text || "No response received.";
  } catch (e) {
    return `⚠ Could not connect to AI — check your internet connection.\n\nError: ${e.message}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SUPABASE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

// Map a Supabase DB row → app resident object
function rowToResident(r) {
  return {
    id: r.id, name: r.name, initials: r.initials, color: r.color,
    room: r.room, dob: r.dob, nhsNo: r.nhs_no, gp: r.gp, gpPhone: r.gp_phone,
    allergies: r.allergies || [], risks: r.risks || [],
    keyWorker: r.key_worker, communication: r.communication, emergency: r.emergency,
    notes: r.notes || [], meds: r.meds || [],
    controlledDrugs: r.controlled_drugs || [], incidents: r.incidents || [],
    aiHistory: r.ai_history || [], carePlanData: r.care_plan_data || {},
  };
}

// Map an app resident object → Supabase DB row
function residentToRow(r) {
  return {
    id: r.id, name: r.name, initials: r.initials, color: r.color,
    room: r.room, dob: r.dob, nhs_no: r.nhsNo, gp: r.gp, gp_phone: r.gpPhone,
    allergies: r.allergies, risks: r.risks,
    key_worker: r.keyWorker, communication: r.communication, emergency: r.emergency,
    notes: r.notes, meds: r.meds,
    controlled_drugs: r.controlledDrugs, incidents: r.incidents,
    ai_history: r.aiHistory, care_plan_data: r.carePlanData,
  };
}

// Map a Supabase DB row → app shift object
function rowToShift(s) {
  return {
    id: s.id, staffId: s.staff_id, staffName: s.staff_name,
    date: s.date, shift: s.shift, start: s.start, end: s.end_time,
    hours: s.hours, notes: s.notes, status: s.status,
  };
}

// Map an app shift object → Supabase DB row
function shiftToRow(s) {
  return {
    id: s.id, staff_id: s.staffId, staff_name: s.staffName,
    date: s.date, shift: s.shift, start: s.start, end_time: s.end,
    hours: s.hours, notes: s.notes, status: s.status,
  };
}

async function fetchResidents() {
  const { data, error } = await supabase
    .from("residents")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) { console.error("fetchResidents:", error.message); return null; }
  return data.map(rowToResident);
}

async function saveResident(resident) {
  const { error } = await supabase
    .from("residents")
    .upsert(residentToRow(resident), { onConflict: "id" });
  if (error) console.error("saveResident:", error.message);
}

async function fetchShifts() {
  const { data, error } = await supabase
    .from("shifts")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) { console.error("fetchShifts:", error.message); return null; }
  return data.map(rowToShift);
}

async function upsertShift(shift) {
  const { error } = await supabase
    .from("shifts")
    .upsert(shiftToRow(shift), { onConflict: "id" });
  if (error) console.error("upsertShift:", error.message);
}

async function deleteShiftById(id) {
  const { error } = await supabase.from("shifts").delete().eq("id", id);
  if (error) console.error("deleteShift:", error.message);
}

// Calls /api/claude (Vercel serverless function) to produce a 1-sentence
// neutral summary of user-submitted text. Skips short text and falls back
// gracefully if the API isn't available (e.g. running locally with `npm start`
// instead of `vercel dev`). Never throws — returns null on any failure.
async function summarizeText(text) {
  if (!text || text.trim().length < 150) return null;
  try {
    const resp = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system:
          "You are a feedback triage assistant for a care home software product. " +
          "Output ONLY a single neutral sentence (max 25 words) capturing the main point, " +
          "sentiment (positive/negative/neutral), and any specific feature mentioned. " +
          "No preamble, no quotes, no labels — just the sentence.",
        prompt: `Summarise this user submission:\n"""${text.trim()}"""`,
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const out = (data.text || "").trim();
    return out || null;
  } catch {
    return null;
  }
}

async function saveBetaRegistration(form) {
  const summary = await summarizeText(form.reason);
  const { error } = await supabase.from("beta_registrations").insert({
    name: form.name, email: form.email, role: form.role,
    org: form.org || null, reason: form.reason,
    summary,
  });
  if (error) {
    console.error("saveBetaReg:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

async function saveFeedback(form) {
  const summary = await summarizeText(form.message);
  const { error } = await supabase.from("feedback").insert({
    name:     form.name     || null,
    email:    form.email    || null,
    role:     form.role     || null,
    rating:   form.rating   || null,
    category: form.category || null,
    message:  form.message,
    summary,
    page:     form.page     || null,
  });
  if (error) {
    console.error("saveFeedback:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// UI ATOMS
// ─────────────────────────────────────────────────────────────────────────────
const Spin = () => (
  <span style={{ display:"inline-block", width:14, height:14, border:`2px solid #1E2D42`, borderTopColor:C.accent, borderRadius:"50%", animation:"spin .7s linear infinite", verticalAlign:"middle" }}/>
);

const Av = ({ initials, color, size = 44 }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:color+"22", border:`2px solid ${color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.3, fontWeight:800, color, flexShrink:0, fontFamily:MONO, letterSpacing:0 }}>
    {initials}
  </div>
);

const Badge = ({ children, color = C.accent }) => (
  <span style={{ display:"inline-flex", alignItems:"center", gap:3, padding:"2px 8px", borderRadius:99, fontSize:10, fontWeight:700, color, background:color+"22", letterSpacing:0.3, whiteSpace:"nowrap", flexShrink:0 }}>
    {children}
  </span>
);

const Chip = ({ children, active, onClick, color = C.accent }) => (
  <button onClick={onClick} style={{ padding:"3px 10px", borderRadius:99, border:`1px solid ${active ? color : C.border}`, background: active ? color+"22" : "transparent", color: active ? color : C.muted, fontSize:11, fontWeight:600, cursor:"pointer", transition:"all .15s", outline:"none" }}>
    {children}
  </button>
);

const Btn = ({ children, onClick, color = C.accent, disabled, outline, full, size = "md", type = "button" }) => {
  const pad   = size === "sm" ? "5px 12px" : size === "lg" ? "13px 20px" : "8px 18px";
  const fs    = size === "sm" ? 11 : size === "lg" ? 14 : 12;
  const isDark = !outline && (color === C.accent || color === C.green || color === "#10B981" || color === "#00D4AA");
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
      padding:pad, fontSize:fs, fontWeight:800, cursor:disabled ? "not-allowed" : "pointer",
      borderRadius:10, transition:"all .2s", width:full ? "100%" : undefined, outline:"none",
      background: disabled ? C.faint : outline ? "transparent" : color,
      color: disabled ? C.muted : outline ? color : isDark ? "#000" : C.white,
      border:`1px solid ${disabled ? C.border : color}`,
      opacity: disabled ? 0.6 : 1,
    }}>{children}</button>
  );
};

const Card = ({ children, style = {}, onClick, accent }) => (
  <div onClick={onClick} style={{
    background:C.card, border:`1px solid ${accent || C.border}`, borderRadius:14, padding:14,
    cursor:onClick ? "pointer" : undefined, transition:"all .2s",
    ...style,
  }}>{children}</div>
);

const Section = ({ title, children, color = C.accent }) => (
  <Card style={{ marginBottom:10 }}>
    <p style={{ fontWeight:800, fontSize:11, color, textTransform:"uppercase", letterSpacing:1, marginBottom:12, paddingBottom:8, borderBottom:`1px solid ${C.border}` }}>{title}</p>
    {children}
  </Card>
);

const InfoRow = ({ label, value, mono }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8, gap:8 }}>
    <p style={{ fontSize:11, color:C.muted, flexShrink:0, marginTop:1 }}>{label}</p>
    <p style={{ fontSize:12, color:value ? C.text : C.muted, fontFamily: mono ? MONO : FONT, textAlign:"right", fontStyle: value ? undefined : "italic" }}>{value || "Not recorded"}</p>
  </div>
);

const StatusPill = ({ status }) => {
  const map = {
    administered:[C.accent,"✅ Given"],
    refused:[C.red,"❌ Refused"],
    pending:[C.amber,"⏳ Pending"],
    delayed:[C.blue,"⏸ Delayed"],
    unavailable:[C.muted,"— Unavailable"],
  };
  const [color, label] = map[status] || [C.muted, status];
  return <Badge color={color}>{label}</Badge>;
};

const RiskBadge = ({ level }) => {
  const map = { High:[C.red,"🔴"], Medium:[C.amber,"🟡"], Low:[C.green,"🟢"] };
  const [color, icon] = map[level] || [C.muted,"⚪"];
  return <Badge color={color}>{icon} {level}</Badge>;
};

const Alert = ({ icon, title, body, color = C.amber }) => (
  <div style={{ background:color+"15", border:`1px solid ${color}44`, borderRadius:12, padding:"10px 14px", display:"flex", gap:10, alignItems:"flex-start" }}>
    <span style={{ fontSize:18, flexShrink:0 }}>{icon}</span>
    <div>
      <p style={{ fontWeight:700, fontSize:12, color }}>{title}</p>
      {body && <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>{body}</p>}
    </div>
  </div>
);

const FormField = ({ label, children, required, hint, error }) => (
  <div style={{ marginBottom:14 }}>
    {label && (
      <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:5 }}>
        {label}{required && <span style={{ color:C.red }}> *</span>}
      </p>
    )}
    {children}
    {error && <p style={{ fontSize:11, color:C.red, marginTop:3 }}>⚠ {error}</p>}
    {hint && !error && <p style={{ fontSize:11, color:C.muted, marginTop:3 }}>{hint}</p>}
  </div>
);

const inputStyle = (error) => ({
  width:"100%", background:C.surface, border:`1px solid ${error ? C.red : C.border}`,
  borderRadius:10, padding:"9px 12px", color:C.text, fontSize:13, outline:"none",
  transition:"border-color .2s",
});

const Inp = ({ label, value, onChange, placeholder, type = "text", required, hint, error }) => (
  <FormField label={label} required={required} hint={hint} error={error}>
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={inputStyle(error)}
      onFocus={e => e.target.style.borderColor = C.accent}
      onBlur={e  => e.target.style.borderColor = error ? C.red : C.border}
    />
  </FormField>
);

const Sel = ({ label, value, onChange, options, hint }) => (
  <FormField label={label} hint={hint}>
    <select value={value} onChange={onChange} style={{ ...inputStyle(), cursor:"pointer" }}>
      {options.map(o => {
        const val = o.value !== undefined ? o.value : o;
        const lbl = o.label !== undefined ? o.label : o;
        return <option key={val} value={val}>{lbl}</option>;
      })}
    </select>
  </FormField>
);

const Tex = ({ label, value, onChange, placeholder, rows = 3, hint }) => (
  <FormField label={label} hint={hint}>
    <textarea
      value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{ ...inputStyle(), resize:"vertical", fontFamily:FONT }}
      onFocus={e => e.target.style.borderColor = C.accent}
      onBlur={e  => e.target.style.borderColor = C.border}
    />
  </FormField>
);

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showBeta, setShowBeta] = useState(false);
  const [betaForm, setBetaForm] = useState({ name:"", email:"", role:"", org:"", reason:"" });
  const [betaDone, setBetaDone] = useState(false);
  const [betaSaving, setBetaSaving] = useState(false);
  const [betaError, setBetaError] = useState("");

  async function submitBeta() {
    if (!betaForm.name.trim() || !betaForm.email.trim()) {
      setBetaError("Please fill in your name and email.");
      return;
    }
    setBetaSaving(true);
    setBetaError("");
    const res = await saveBetaRegistration(betaForm);
    setBetaSaving(false);
    if (res.ok) {
      setBetaDone(true);
    } else {
      setBetaError(res.error || "Could not submit. Please try again.");
    }
  }

  function resetBeta() {
    setBetaForm({ name:"", email:"", role:"", org:"", reason:"" });
    setBetaDone(false);
    setBetaError("");
  }

  const attempt = useCallback((u) => {
    setLoading(true); setError("");
    setTimeout(() => { onLogin(u); setLoading(false); }, 700);
  }, [onLogin]);

  function handleSubmit(e) {
    e.preventDefault();
    const u = DEMO_USERS.find(x => x.email === email && x.password === password);
    if (u) attempt(u);
    else { setError("Incorrect email or password. Use the demo accounts below."); setLoading(false); }
  }

  return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:400 }}>

        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:68, height:68, borderRadius:20, background:C.accent+"22", border:`2px solid ${C.accent}44`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", fontSize:30 }}>🏥</div>
          <h1 style={{ fontSize:30, fontWeight:900, color:C.white, letterSpacing:-1 }}>CareNote <span style={{ color:C.accent }}>Pro</span></h1>
          <p style={{ color:C.muted, fontSize:13, marginTop:6 }}>Secure AI-Assisted Care Documentation</p>
          <div style={{ display:"flex", justifyContent:"center", gap:6, marginTop:10, flexWrap:"wrap" }}>
            <Badge color={C.accent}>🔒 Encrypted</Badge>
            <Badge color={C.blue}>🤖 AI-Powered</Badge>
            <Badge color={C.purple}>📱 Offline-First</Badge>
          </div>
        </div>

        {/* Login card */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:20, padding:24, marginBottom:12 }}>
          <form onSubmit={handleSubmit}>
            <Inp label="Work Email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" type="email" />
            <div style={{ position:"relative" }}>
              <Inp label="Password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type={showPass ? "text" : "password"} error={error} />
              <button type="button" onClick={() => setShowPass(s => !s)}
                style={{ position:"absolute", right:10, top:27, background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:12, padding:4 }}>
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
            <Btn full size="lg" type="submit" disabled={loading}>
              {loading ? <><Spin /> &nbsp;Signing in…</> : "Sign In →"}
            </Btn>
          </form>

          <div style={{ borderTop:`1px solid ${C.border}`, marginTop:20, paddingTop:16 }}>
            <p style={{ fontSize:11, color:C.muted, textAlign:"center", marginBottom:10, letterSpacing:0.5 }}>DEMO ACCOUNTS — click to sign in</p>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {DEMO_USERS.map(u => (
                <button key={u.id} onClick={() => attempt(u)}
                  style={{ display:"flex", alignItems:"center", gap:10, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:"8px 12px", cursor:"pointer", textAlign:"left", transition:"border-color .15s", outline:"none" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = u.color+"88"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                  <Av initials={u.initials} color={u.color} size={34} />
                  <div>
                    <p style={{ fontSize:13, fontWeight:700, color:C.text }}>{u.name}</p>
                    <p style={{ fontSize:10, color:C.muted }}>{u.role}</p>
                  </div>
                  <span style={{ marginLeft:"auto", color:C.muted, fontSize:11 }}>→</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Beta registration */}
        <button onClick={() => setShowBeta(s => !s)}
          style={{ width:"100%", background:"transparent", border:`1px solid ${C.border}`, borderRadius:12, padding:"10px 16px", color:C.muted, fontSize:12, cursor:"pointer", marginBottom:12, outline:"none" }}>
          {showBeta ? "▲ Close" : "📋 Register to review this beta app"}
        </button>

        {showBeta && (
          <div style={{ background:C.surface, border:`1px solid ${C.accent}44`, borderRadius:16, padding:20, marginBottom:16, animation:"fadeUp .2s ease" }}>
            {betaDone ? (
              <div style={{ textAlign:"center", padding:"10px 0" }}>
                <div style={{ fontSize:40, marginBottom:8 }}>✅</div>
                <p style={{ fontWeight:800, color:C.accent, marginBottom:4 }}>Registration received!</p>
                <p style={{ fontSize:12, color:C.muted, marginBottom:14 }}>Semiu will be in touch with your access details.</p>
                <Btn size="sm" outline color={C.accent} onClick={resetBeta}>+ Submit another</Btn>
              </div>
            ) : (
              <>
                <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:14, marginBottom:16 }}>
                  <p style={{ fontWeight:800, color:C.accent, fontSize:14, marginBottom:8 }}>📋 What is CareNote Pro?</p>
                  <p style={{ fontSize:12, color:C.muted, lineHeight:1.7, marginBottom:10 }}>
                    CareNote Pro is a secure, AI-assisted care documentation app for UK care home staff — designed to reduce paperwork, improve note quality, and strengthen safeguarding. It is part of a PhD research project at <strong style={{ color:C.text }}>Teesside University</strong>.
                  </p>
                  <p style={{ fontWeight:700, color:C.text, fontSize:12, marginBottom:6 }}>Why we need your review</p>
                  <p style={{ fontSize:12, color:C.muted, lineHeight:1.7, marginBottom:10 }}>
                    You are being invited to test this beta version. Your feedback will directly shape the final product — and your experience will contribute to real academic research that could improve care documentation across the UK.
                  </p>
                  <p style={{ fontWeight:700, color:C.text, fontSize:12, marginBottom:6 }}>What we ask of you</p>
                  <p style={{ fontSize:12, color:C.muted, lineHeight:1.7, marginBottom:10 }}>
                    → Explore the app using the demo login accounts<br/>
                    → Try adding a note, recording a medication, generating an AI summary<br/>
                    → Share your honest feedback — good and bad equally valued
                  </p>
                  <div style={{ background:C.surface, borderRadius:8, padding:10, border:`1px solid ${C.border}` }}>
                    <p style={{ fontSize:11, color:C.muted, lineHeight:1.6 }}>
                      🔒 <strong style={{ color:C.text }}>Your data:</strong> All resident data shown is entirely fictional. Your registration details are held securely and used only for this research project. Never shared with third parties. Designed in line with UK GDPR and Teesside University research ethics guidelines.
                    </p>
                  </div>
                </div>
                <p style={{ fontWeight:800, color:C.accent, marginBottom:14, fontSize:14 }}>Register to Review</p>
                <Inp label="Full Name" value={betaForm.name} onChange={e => setBetaForm(f => ({...f, name:e.target.value}))} placeholder="Your full name" required />
                <Inp label="Email" value={betaForm.email} onChange={e => setBetaForm(f => ({...f, email:e.target.value}))} placeholder="your@email.com" type="email" required />
                <Sel label="Your Role" value={betaForm.role} onChange={e => setBetaForm(f => ({...f, role:e.target.value}))}
                  options={["Select your role","Care Worker / Support Worker","Senior Carer","Registered Nurse","Care Home Manager","Domiciliary Carer","Researcher / Academic","Other"]} />
                <Inp label="Organisation (optional)" value={betaForm.org} onChange={e => setBetaForm(f => ({...f, org:e.target.value}))} placeholder="Your care home or organisation" />
                <Tex label="Why do you want to review CareNote Pro?" value={betaForm.reason} onChange={e => setBetaForm(f => ({...f, reason:e.target.value}))} placeholder="Tell us about your interest…" rows={3} />
                {betaError && (
                  <div style={{ marginBottom:10 }}>
                    <Alert icon="⚠" title="Could not submit" body={betaError} color={C.red} />
                  </div>
                )}
                <Btn full color={C.accent} onClick={submitBeta} disabled={betaSaving}>
                  {betaSaving ? <><Spin />&nbsp;Submitting…</> : "Submit Registration"}
                </Btn>
              </>
            )}
          </div>
        )}

        <p style={{ textAlign:"center", fontSize:10, color:C.faint }}>
          Beta v1.0 · CareNote Pro · Teesside University Research<br />
          All data in this demo is fictional. © 2026 Semiu.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ user, residents, shifts, onSelect, onAdd }) {
  const now     = new Date();
  const time    = now.toLocaleTimeString("en-GB", { hour:"2-digit", minute:"2-digit" });
  const date    = now.toLocaleDateString("en-GB",  { weekday:"long", day:"numeric", month:"long", year:"numeric" });
  const hour    = now.getHours();
  const greet   = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const myShift = shifts.find(s => s.staffName === user.name && s.status === "active");
  const pending = residents.reduce((a,r) => a + r.meds.filter(m => m.status === "pending").length, 0);
  const cdPend  = residents.reduce((a,r) => a + (r.controlledDrugs||[]).filter(c => c.status === "pending").length, 0);
  const notes   = residents.reduce((a,r) => a + r.notes.length, 0);

  return (
    <div style={{ paddingBottom:80, animation:"fadeUp .4s ease" }}>
      {/* Header */}
      <div style={{ padding:"20px 20px 0", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <p style={{ color:C.muted, fontSize:12, marginBottom:4 }}>{date}</p>
            <h1 style={{ fontSize:22, fontWeight:900, letterSpacing:-0.5, lineHeight:1.2 }}>
              {greet},<br /><span style={{ color:C.accent }}>{user.name.split(" ")[0]}</span> 👋
            </h1>
            <p style={{ color:C.muted, fontSize:12, marginTop:4 }}>{user.role}{myShift ? ` · ${myShift.shift}` : ""}</p>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:28, fontWeight:900, fontFamily:MONO, color:C.accent, letterSpacing:-1 }}>{time}</div>
            {pending > 0 && <Badge color={C.amber}>⚠ {pending} med{pending !== 1 ? "s" : ""} due</Badge>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, padding:"0 20px", marginBottom:16 }}>
        {[
          { l:"Residents",   v:residents.length, c:C.blue,   icon:"👥" },
          { l:"Meds pending",v:pending,           c:C.amber,  icon:"💊" },
          { l:"Notes today", v:notes,             c:C.accent, icon:"📝" },
        ].map(s => (
          <div key={s.l} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"12px 8px", textAlign:"center" }}>
            <div style={{ fontSize:20, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:900, color:s.c, fontFamily:MONO }}>{s.v}</div>
            <div style={{ fontSize:10, color:C.muted, marginTop:1 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      <div style={{ padding:"0 20px", marginBottom:16, display:"flex", flexDirection:"column", gap:8 }}>
        {cdPend > 0 && <Alert icon="⚠️" title="Controlled drug administration due" body="Two-staff witness required — check CD register" color={C.red} />}
        {pending > 0 && <Alert icon="💊" title={`${pending} medication${pending !== 1 ? "s" : ""} pending`} body={`Due across ${residents.filter(r => r.meds.some(m => m.status === "pending")).length} residents`} color={C.amber} />}
        <Alert icon="🔁" title="End-of-shift handover" body="Tap any resident → Notes tab → Generate AI Handover before shift ends" color={C.accent} />
      </div>

      {/* Residents */}
      <div style={{ padding:"0 20px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <p style={{ fontSize:11, fontWeight:700, color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>My Residents</p>
          <Btn size="sm" onClick={onAdd}>+ Add Resident</Btn>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {residents.map(r => {
            const pend = r.meds.filter(m => m.status === "pending").length;
            const cdp  = (r.controlledDrugs||[]).filter(c => c.status === "pending").length;
            const last = r.notes[r.notes.length - 1];
            return (
              <button key={r.id} onClick={() => onSelect(r)}
                style={{ display:"flex", alignItems:"center", gap:12, width:"100%", textAlign:"left", background:C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:14, cursor:"pointer", transition:"all .2s", outline:"none" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = r.color+"66"; e.currentTarget.style.background = C.card2; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border;     e.currentTarget.style.background = C.card;  }}>
                <Av initials={r.initials} color={r.color} size={52} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
                    <p style={{ fontWeight:800, fontSize:15 }}>{r.name}</p>
                    <div style={{ display:"flex", gap:4 }}>
                      {cdp > 0 && <Badge color={C.red}>⚠️ CD</Badge>}
                      {pend > 0 && <Badge color={C.amber}>💊 {pend}</Badge>}
                    </div>
                  </div>
                  <p style={{ fontSize:11, color:C.muted }}>{r.room} · Key worker: {r.keyWorker}</p>
                  {last && <p style={{ fontSize:11, color:C.faint, marginTop:3, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{last.time} · {last.mood} {last.text.slice(0, 55)}…</p>}
                  <div style={{ display:"flex", gap:4, marginTop:6, flexWrap:"wrap" }}>
                    {r.risks.slice(0,2).map(risk => <Badge key={risk} color={C.red}>{risk}</Badge>)}
                    {r.allergies.slice(0,1).map(a => <Badge key={a} color={C.amber}>🚫 {a}</Badge>)}
                  </div>
                </div>
                <span style={{ color:C.muted, fontSize:22 }}>›</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTES TAB
// ─────────────────────────────────────────────────────────────────────────────
function NotesTab({ resident, user, onUpdate }) {
  const [adding, setAdding]       = useState(false);
  const [mood, setMood]           = useState("😊");
  const [text, setText]           = useState("");
  const [tags, setTags]           = useState([]);
  const [editId, setEditId]       = useState(null);
  const [editData, setEditData]   = useState({});
  const [proofId, setProofId]     = useState(null);
  const [proofText, setProofText] = useState(null);
  const [proofLoading, setProofLoading] = useState(false);
  const [handover, setHandover]   = useState("");
  const [handoverLoading, setHandoverLoading] = useState(false);
  const [handoverApproved, setHandoverApproved] = useState(false);

  const ta = { width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:"9px 12px", color:C.text, fontSize:13, outline:"none", resize:"vertical", fontFamily:FONT };

  function addNote() {
    if (!text.trim()) return;
    const note = {
      id:"N"+Date.now(),
      time:new Date().toLocaleTimeString("en-GB", { hour:"2-digit", minute:"2-digit" }),
      mood, author:user.name, text:text.trim(), tags, edited:false,
    };
    onUpdate(resident.id, "notes", [...resident.notes, note]);
    setText(""); setTags([]); setMood("😊"); setAdding(false);
  }

  function saveEdit() {
    onUpdate(resident.id, "notes", resident.notes.map(n =>
      n.id === editId ? { ...n, ...editData, edited:true, editedBy:user.name, editedAt:new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}) } : n
    ));
    setEditId(null);
  }

  function deleteNote(id) {
    if (window.confirm("Delete this note? This cannot be undone."))
      onUpdate(resident.id, "notes", resident.notes.filter(n => n.id !== id));
  }

  async function proofread(note) {
    setProofId(note.id); setProofText(null); setProofLoading(true);
    const r = await callClaude(
      `Rewrite this care note professionally. Fix grammar and spelling. Keep ALL facts identical — do not add or remove any information. Return ONLY the improved note text.\n\nOriginal:\n"${note.text}"`,
      "Return ONLY the rewritten note. No explanation, no intro, no quotes."
    );
    const cleaned = r.replace(/^["']|["']$/g,"").replace(/This output was AI-assisted.*$/s,"").trim();
    setProofText(cleaned); setProofLoading(false);
  }

  function acceptProof(noteId) {
    onUpdate(resident.id, "notes", resident.notes.map(n =>
      n.id === noteId ? { ...n, text:proofText, aiProofread:true, originalText:n.text } : n
    ));
    setProofId(null); setProofText(null);
  }

  async function generateHandover() {
    setHandoverLoading(true); setHandover(""); setHandoverApproved(false);
    const lines = resident.notes.map(n => `[${n.time}] ${n.mood} ${n.author}: ${n.text}`).join("\n");
    const r = await callClaude(
      `Write a professional shift handover report for ${resident.name} (${resident.room}) for incoming staff.\nStructure: Overview | Key Events | Food & Fluid | Mood & Behaviour | Any Concerns | Actions Required\nBased ONLY on:\n${lines}`
    );
    setHandover(r); setHandoverLoading(false);
  }

  function toggleTag(t) { setTags(ts => ts.includes(t) ? ts.filter(x => x !== t) : [...ts, t]); }
  function toggleEditTag(t) { setEditData(d => ({ ...d, tags: (d.tags||[]).includes(t) ? (d.tags||[]).filter(x=>x!==t) : [...(d.tags||[]),t] })); }

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <p style={{ fontSize:11, fontWeight:700, color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>Today's Notes ({resident.notes.length})</p>
        <Btn size="sm" onClick={() => setAdding(a => !a)}>+ Add Note</Btn>
      </div>

      {/* Handover generator */}
      <div style={{ background:C.card2, border:`1px solid ${C.border}`, borderRadius:14, padding:12, marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ fontWeight:800, fontSize:13 }}>🔁 AI Shift Handover</p>
            <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>Generate handover from all {resident.notes.length} notes</p>
          </div>
          <Btn size="sm" color={C.purple} onClick={generateHandover} disabled={handoverLoading || resident.notes.length === 0}>
            {handoverLoading ? <><Spin />&nbsp;Writing…</> : "✨ Generate"}
          </Btn>
        </div>
        {handover && (
          <div style={{ marginTop:12, animation:"fadeUp .3s ease" }}>
            {handoverApproved && <Alert icon="✅" title="Approved & saved to Handovers" color={C.accent} />}
            <div style={{ background:C.surface, border:`1px solid ${C.purple}44`, borderRadius:10, padding:12, margin:"8px 0" }}>
              <p style={{ fontSize:12, color:C.text, lineHeight:1.8, whiteSpace:"pre-wrap" }}>{handover}</p>
            </div>
            <Alert icon="⚠" title="Review before approving — AI only summarises existing notes." color={C.amber} />
            {!handoverApproved && (
              <div style={{ display:"flex", gap:8, marginTop:8 }}>
                <Btn full color={C.accent} onClick={() => setHandoverApproved(true)}>✅ Approve & Save</Btn>
                <Btn outline color={C.muted} onClick={() => setHandover("")}>✕ Discard</Btn>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add form */}
      {adding && (
        <div style={{ background:C.card2, border:`1px solid ${C.accent}44`, borderRadius:16, padding:14, marginBottom:14, animation:"fadeUp .2s ease" }}>
          <div style={{ display:"flex", gap:6, marginBottom:10, flexWrap:"wrap" }}>
            {MOODS.map(m => (
              <button key={m} onClick={() => setMood(m)} style={{ fontSize:22, background: mood===m ? C.accent+"22" : "transparent", border:`1px solid ${mood===m ? C.accent : C.border}`, borderRadius:8, width:38, height:38, cursor:"pointer", outline:"none" }}>{m}</button>
            ))}
          </div>
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Write note here…" rows={4} style={{ ...ta, marginBottom:8 }} />
          <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10 }}>
            {TAGS.map(t => <Chip key={t} active={tags.includes(t)} onClick={() => toggleTag(t)}>{t}</Chip>)}
          </div>
          <Alert icon="⏱" title="Timestamp is set automatically and cannot be changed after saving." color={C.amber} />
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:10 }}>
            <Btn outline color={C.muted} onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn color={C.accent} onClick={addNote}>Save Note</Btn>
          </div>
        </div>
      )}

      {/* Notes list */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {[...resident.notes].reverse().map(n => {
          const isEditing = editId === n.id;
          const isProofing = proofId === n.id;
          return (
            <div key={n.id} style={{ background: isEditing ? C.card2 : C.card, border:`1px solid ${isEditing ? C.accent+"66" : C.border}`, borderRadius:14, padding:14, transition:"all .2s" }}>
              {/* Header */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                  <span style={{ fontSize:20 }}>{isEditing ? (editData.mood || n.mood) : n.mood}</span>
                  <span style={{ fontFamily:MONO, fontSize:12, color:C.accent, fontWeight:700 }}>{n.time}</span>
                  {n.edited && <Badge color={C.amber}>✏ Edited {n.editedAt}</Badge>}
                  {n.aiProofread && <Badge color={C.purple}>✨ AI improved</Badge>}
                </div>
                <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                  <span style={{ fontSize:10, color:C.muted }}>{n.author}</span>
                  {!isEditing && <>
                    <button onClick={() => { setEditId(n.id); setEditData({ mood:n.mood, text:n.text, tags:n.tags||[] }); }}
                      style={{ background:"none", border:`1px solid ${C.border}`, color:C.muted, borderRadius:6, padding:"2px 8px", fontSize:10, cursor:"pointer", fontWeight:700, outline:"none" }}>✏ Edit</button>
                    <button onClick={() => deleteNote(n.id)}
                      style={{ background:"none", border:`1px solid ${C.red}44`, color:C.red, borderRadius:6, padding:"2px 8px", fontSize:10, cursor:"pointer", outline:"none" }}>🗑</button>
                  </>}
                </div>
              </div>

              {isEditing ? (
                <>
                  <div style={{ display:"flex", gap:5, marginBottom:8, flexWrap:"wrap" }}>
                    {MOODS.map(m => (
                      <button key={m} onClick={() => setEditData(d => ({...d,mood:m}))} style={{ fontSize:20, background:editData.mood===m?C.accent+"22":"transparent", border:`1px solid ${editData.mood===m?C.accent:C.border}`, borderRadius:7, width:34, height:34, cursor:"pointer", outline:"none" }}>{m}</button>
                    ))}
                  </div>
                  <textarea value={editData.text} onChange={e => setEditData(d=>({...d,text:e.target.value}))} rows={4} style={{ ...ta, marginBottom:8 }} />
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10 }}>
                    {TAGS.map(t => <Chip key={t} active={editData.tags?.includes(t)} onClick={() => toggleEditTag(t)}>{t}</Chip>)}
                  </div>
                  <Alert icon="⚠" title={`Timestamp (${n.time}) is locked. Edit is recorded for audit: ${user.name}.`} color={C.amber} />
                  <div style={{ display:"flex", gap:8, marginTop:10 }}>
                    <Btn outline color={C.muted} onClick={() => setEditId(null)}>Cancel</Btn>
                    <Btn full color={C.accent} onClick={saveEdit}>Save Edit ✍️</Btn>
                  </div>
                </>
              ) : (
                <>
                  <p style={{ fontSize:13, lineHeight:1.7, color:C.text, marginBottom:8 }}>{n.text}</p>
                  {n.tags?.length > 0 && (
                    <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:8 }}>
                      {n.tags.map(t => <Badge key={t} color={C.blue}>{t}</Badge>)}
                    </div>
                  )}
                  {/* AI Proofread */}
                  {!isProofing && (
                    <button onClick={() => proofread(n)}
                      style={{ display:"flex", alignItems:"center", gap:5, background:"transparent", border:`1px solid ${C.purple}55`, color:C.purple, borderRadius:8, padding:"4px 10px", fontSize:11, fontWeight:700, cursor:"pointer", outline:"none" }}>
                      ✨ AI Proofread & Improve
                    </button>
                  )}
                  {isProofing && proofLoading && (
                    <div style={{ display:"flex", alignItems:"center", gap:6, padding:"6px 0" }}>
                      <Spin />&nbsp;<span style={{ fontSize:12, color:C.muted }}>AI is proofreading…</span>
                    </div>
                  )}
                  {isProofing && proofText && (
                    <div style={{ marginTop:10, background:C.surface, border:`1px solid ${C.purple}44`, borderRadius:10, padding:12, animation:"fadeUp .25s ease" }}>
                      <p style={{ fontSize:11, fontWeight:700, color:C.purple, marginBottom:8 }}>✨ AI Suggested Improvement</p>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
                        <div style={{ background:C.card, borderRadius:8, padding:8 }}>
                          <p style={{ fontSize:10, color:C.muted, marginBottom:4 }}>ORIGINAL</p>
                          <p style={{ fontSize:11, color:C.muted, lineHeight:1.5, fontStyle:"italic" }}>{n.text}</p>
                        </div>
                        <div style={{ background:C.accentGlow, borderRadius:8, padding:8, border:`1px solid ${C.accent}33` }}>
                          <p style={{ fontSize:10, color:C.accent, marginBottom:4 }}>IMPROVED</p>
                          <p style={{ fontSize:11, color:C.text, lineHeight:1.5 }}>{proofText}</p>
                        </div>
                      </div>
                      <div style={{ display:"flex", gap:8 }}>
                        <Btn full size="sm" color={C.accent} onClick={() => acceptProof(n.id)}>✅ Use Improved</Btn>
                        <Btn size="sm" outline color={C.muted} onClick={() => { setProofId(null); setProofText(null); }}>Keep Original</Btn>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {resident.notes.length === 0 && (
        <div style={{ textAlign:"center", padding:"40px 0", color:C.muted }}>
          <p style={{ fontSize:36, marginBottom:8 }}>📝</p>
          <p style={{ fontSize:13 }}>No notes yet this shift.</p>
          <p style={{ fontSize:12, marginTop:4 }}>Tap + Add Note to record the first entry.</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAR TAB
// ─────────────────────────────────────────────────────────────────────────────
function MARTab({ resident, user, onUpdate }) {
  const [rec, setRec]       = useState(null);
  const [action, setAct]    = useState("administered");
  const [note, setNote]     = useState("");
  const [editId, setEditId] = useState(null);
  const [editDraft, setED]  = useState({});
  const [addOpen, setAdd]   = useState(false);
  const [newMed, setNM]     = useState({ name:"", dose:"", time:"08:00", route:"Oral", stock:"", notes:"" });
  const [stockId, setStock] = useState(null);
  const [stockVal, setStockVal] = useState("");

  const ROUTES = ["Oral","Sublingual","Topical","Inhaled","Injection","Patch","Drops","Suppository","Nasal"];

  function record(idx) {
    const t = new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
    onUpdate(resident.id,"meds",resident.meds.map((m,i)=>
      i===idx ? {...m,status:action,by:user.name,note,sig:true,sigTime:t} : m
    ));
    setRec(null); setNote(""); setAct("administered");
  }

  function addMed() {
    if (!newMed.name.trim()) return;
    const med = {
      id:"M"+Date.now(),
      name: newMed.name.trim() + (newMed.dose.trim() ? " "+newMed.dose.trim() : ""),
      time: newMed.time, route: newMed.route,
      stock: newMed.stock ? parseInt(newMed.stock) : null,
      notes: newMed.notes,
      status:"pending", by:"", note:"", sig:false, sigTime:"",
    };
    onUpdate(resident.id,"meds",[...resident.meds, med]);
    setNM({name:"",dose:"",time:"08:00",route:"Oral",stock:"",notes:""});
    setAdd(false);
  }

  function removeMed(id) {
    if (window.confirm("Remove this medication from the MAR? This action is recorded for audit."))
      onUpdate(resident.id,"meds",resident.meds.filter(m=>m.id!==id));
  }

  function saveEdit(id) {
    onUpdate(resident.id,"meds",resident.meds.map(m=>m.id===id?{...m,...editDraft}:m));
    setEditId(null);
  }

  function saveStock(id) {
    const v = parseInt(stockVal);
    if (isNaN(v)||v<0) return;
    onUpdate(resident.id,"meds",resident.meds.map(m=>m.id===id?{...m,stock:v}:m));
    setStock(null); setStockVal("");
  }

  const canManage = user.role==="Senior Support Worker"||user.role==="Registered Manager";
  const inp14 = {width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",color:C.text,fontSize:13,outline:"none"};

  return (
    <div>
      <Alert icon="⚠️" title="AI Safety: AI will never assume medication was given. Every dose must be manually confirmed and digitally signed." color={C.amber} />
      <div style={{height:12}}/>

      {/* Stock summary */}
      {resident.meds.some(m=>m.stock!==null&&m.stock!==undefined) && (
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:12,marginBottom:14}}>
          <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Stock Levels</p>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {resident.meds.filter(m=>m.stock!==null&&m.stock!==undefined).map(m=>(
              <div key={m.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <p style={{fontSize:12,color:C.text,flex:1}}>{m.name}</p>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:12,fontWeight:700,color:m.stock<=7?C.red:m.stock<=14?C.amber:C.accent,fontFamily:MONO}}>{m.stock} left</span>
                  {m.stock<=7&&<Badge color={C.red}>⚠ Low stock</Badge>}
                  {canManage&&(
                    <button onClick={()=>{setStock(m.id);setStockVal(String(m.stock));}} style={{background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:6,padding:"2px 8px",fontSize:10,cursor:"pointer",outline:"none"}}>Update</button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {stockId&&(
            <div style={{marginTop:10,borderTop:`1px solid ${C.border}`,paddingTop:10,display:"flex",gap:8,alignItems:"center"}}>
              <p style={{fontSize:12,color:C.muted,flexShrink:0}}>New stock count:</p>
              <input type="number" value={stockVal} onChange={e=>setStockVal(e.target.value)} style={{...inp14,flex:1}}/>
              <Btn size="sm" color={C.accent} onClick={()=>saveStock(stockId)}>Save</Btn>
              <Btn size="sm" outline color={C.muted} onClick={()=>setStock(null)}>✕</Btn>
            </div>
          )}
        </div>
      )}

      {/* Add medication */}
      {canManage && (
        <div style={{marginBottom:14}}>
          {!addOpen ? (
            <Btn full size="sm" color={C.blue} outline onClick={()=>setAdd(true)}>+ Add Medication to MAR</Btn>
          ) : (
            <div style={{background:C.card2,border:`1px solid ${C.blue}44`,borderRadius:14,padding:14,animation:"fadeUp .2s ease"}}>
              <p style={{fontWeight:800,fontSize:13,color:C.blue,marginBottom:12}}>Add New Medication</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
                <div>
                  <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Medication Name *</p>
                  <input value={newMed.name} onChange={e=>setNM(n=>({...n,name:e.target.value}))} placeholder="e.g. Amlodipine" style={inp14}/>
                </div>
                <div>
                  <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Dose</p>
                  <input value={newMed.dose} onChange={e=>setNM(n=>({...n,dose:e.target.value}))} placeholder="e.g. 5mg" style={inp14}/>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:8}}>
                <div>
                  <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Time</p>
                  <input type="time" value={newMed.time} onChange={e=>setNM(n=>({...n,time:e.target.value}))} style={{...inp14,cursor:"pointer"}}/>
                </div>
                <div>
                  <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Route</p>
                  <select value={newMed.route} onChange={e=>setNM(n=>({...n,route:e.target.value}))} style={{...inp14,cursor:"pointer"}}>
                    {ROUTES.map(r=><option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Stock</p>
                  <input type="number" value={newMed.stock} onChange={e=>setNM(n=>({...n,stock:e.target.value}))} placeholder="e.g. 28" style={inp14}/>
                </div>
              </div>
              <div style={{marginBottom:10}}>
                <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Additional Notes</p>
                <input value={newMed.notes} onChange={e=>setNM(n=>({...n,notes:e.target.value}))} placeholder="e.g. Give with food, PRN medication" style={inp14}/>
              </div>
              <div style={{display:"flex",gap:8}}>
                <Btn outline color={C.muted} onClick={()=>setAdd(false)}>Cancel</Btn>
                <Btn full color={C.blue} onClick={addMed}>Add to MAR</Btn>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Medication list */}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {resident.meds.length===0&&(
          <div style={{textAlign:"center",padding:"30px 0",color:C.muted}}>
            <p style={{fontSize:36,marginBottom:8}}>💊</p>
            <p style={{fontSize:13}}>No medications on MAR. {canManage?"Tap + Add Medication to add one.":""}</p>
          </div>
        )}
        {resident.meds.map((m,i)=>(
          <div key={m.id} style={{background:C.card,border:`1px solid ${rec===i?C.accent+"66":editId===m.id?C.blue+"66":C.border}`,borderRadius:14,padding:14}}>
            {editId===m.id ? (
              <div style={{animation:"fadeUp .2s ease"}}>
                <p style={{fontWeight:800,fontSize:13,color:C.blue,marginBottom:12}}>Edit Medication</p>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
                  <div>
                    <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Name</p>
                    <input value={editDraft.name||""} onChange={e=>setED(d=>({...d,name:e.target.value}))} style={inp14}/>
                  </div>
                  <div>
                    <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Time</p>
                    <input type="time" value={editDraft.time||""} onChange={e=>setED(d=>({...d,time:e.target.value}))} style={{...inp14,cursor:"pointer"}}/>
                  </div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                  <div>
                    <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Route</p>
                    <select value={editDraft.route||"Oral"} onChange={e=>setED(d=>({...d,route:e.target.value}))} style={{...inp14,cursor:"pointer"}}>
                      {ROUTES.map(r=><option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <p style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>Stock</p>
                    <input type="number" value={editDraft.stock||""} onChange={e=>setED(d=>({...d,stock:parseInt(e.target.value)||0}))} style={inp14}/>
                  </div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  <Btn outline color={C.muted} onClick={()=>setEditId(null)}>Cancel</Btn>
                  <Btn full color={C.blue} onClick={()=>saveEdit(m.id)}>Save Changes</Btn>
                  <Btn color={C.red} outline onClick={()=>{setEditId(null);removeMed(m.id);}}>Remove</Btn>
                </div>
              </div>
            ) : (
              <>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontWeight:800,fontSize:15}}>{m.name}</p>
                    <p style={{fontSize:11,color:C.muted,marginTop:2}}>
                      <span style={{fontFamily:MONO,color:C.accent}}>{m.time}</span> · {m.route}
                      {m.stock!==null&&m.stock!==undefined&&<span style={{marginLeft:8,color:m.stock<=7?C.red:m.stock<=14?C.amber:C.muted}}>· Stock: {m.stock}</span>}
                    </p>
                    {m.notes&&<p style={{fontSize:11,color:C.muted,marginTop:2,fontStyle:"italic"}}>{m.notes}</p>}
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
                    <StatusPill status={m.status}/>
                    {canManage&&(
                      <button onClick={()=>{setEditId(m.id);setED({name:m.name,time:m.time,route:m.route,stock:m.stock,notes:m.notes});}}
                        style={{background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:6,padding:"2px 8px",fontSize:10,cursor:"pointer",outline:"none"}}>✏ Edit</button>
                    )}
                  </div>
                </div>
                {m.by&&<p style={{fontSize:11,color:C.muted}}>Recorded by: {m.by}{m.sig?" ✍️":""}{m.sigTime?` at ${m.sigTime}`:""}</p>}
                {m.note&&<p style={{fontSize:11,color:C.muted,fontStyle:"italic",marginTop:2}}>{m.note}</p>}
                {m.status==="pending"&&rec!==i&&(
                  <button onClick={()=>setRec(i)} style={{marginTop:10,width:"100%",background:C.accent+"22",border:`1px solid ${C.accent}`,color:C.accent,borderRadius:10,padding:"8px 0",fontSize:12,fontWeight:800,cursor:"pointer",outline:"none"}}>
                    Record Administration →
                  </button>
                )}
                {rec===i&&(
                  <div style={{marginTop:12,borderTop:`1px solid ${C.border}`,paddingTop:12,animation:"fadeUp .2s ease"}}>
                    <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
                      {["administered","refused","delayed","unavailable"].map(a=>(
                        <Chip key={a} active={action===a} onClick={()=>setAct(a)} color={a==="administered"?C.accent:a==="refused"?C.red:C.amber}>{a}</Chip>
                      ))}
                    </div>
                    <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional note (e.g. reason for refusal)…"
                      style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",color:C.text,fontSize:12,outline:"none",marginBottom:10}}/>
                    <div style={{display:"flex",gap:8}}>
                      <Btn outline color={C.muted} onClick={()=>setRec(null)}>Cancel</Btn>
                      <Btn full color={C.accent} onClick={()=>record(i)}>Confirm & Sign ✍️</Btn>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTROLLED DRUGS TAB
// ─────────────────────────────────────────────────────────────────────────────
function CDTab({ resident, user, onUpdate }) {
  const [rec, setRec]         = useState(null);
  const [adminName, setAdmin] = useState(user.name);
  const [witness, setWitness] = useState("");
  const [adminSig, setAS]     = useState(false);
  const [witSig, setWS]       = useState(false);
  const [note, setNote]       = useState("");
  const [stock, setStock]     = useState("");
  const cds = resident.controlledDrugs || [];

  function startRec(i) {
    setRec(i); setAdmin(user.name); setWitness(""); setAS(false); setWS(false);
    setNote(""); setStock(String(Math.max(0, (cds[i].stock || 0) - 1)));
  }

  function save(i) {
    if (!adminSig || !witSig) { alert("Both staff members must sign before saving."); return; }
    if (!witness) { alert("Please select a witness."); return; }
    const t = new Date().toLocaleTimeString("en-GB", { hour:"2-digit", minute:"2-digit" });
    onUpdate(resident.id, "controlledDrugs", cds.map((cd, idx) =>
      idx === i ? { ...cd, status:"administered", adminBy:adminName, witnessBy:witness, adminSig:true, witnessSig:true, adminTime:t, note, stock: stock !== "" ? parseInt(stock, 10) : cd.stock } : cd
    ));
    setRec(null);
  }

  const SigBox = ({ label, name, signed, onSign, color }) => (
    <div style={{ background:C.card, border:`1px solid ${signed ? color : C.border}`, borderRadius:12, padding:12, transition:"border-color .2s" }}>
      <p style={{ fontSize:10, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:4 }}>{label}</p>
      <p style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>{name || "—"}</p>
      <Btn full size="sm" color={color} disabled={signed} onClick={onSign}>{signed ? "✅ Signed" : "✍️ Sign"}</Btn>
    </div>
  );

  return (
    <div>
      <Alert icon="⚠️" title="Controlled Drugs Register" body="All administrations require TWO staff present. Both must sign. Stock must be verified." color={C.red} />
      <div style={{ height:14 }} />
      {cds.length === 0 && (
        <div style={{ textAlign:"center", padding:"30px 0", color:C.muted }}>
          <p style={{ fontSize:36, marginBottom:8 }}>💊</p>
          <p style={{ fontSize:13 }}>No controlled drugs prescribed for this resident.</p>
        </div>
      )}
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {cds.map((cd, i) => (
          <div key={cd.id} style={{ background:C.card, border:`1px solid ${rec===i ? C.red+"66" : cd.status==="administered" ? C.accent+"44" : C.border}`, borderRadius:14, padding:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
              <div>
                <div style={{ marginBottom:4 }}><Badge color={C.red}>⚠️ Schedule 2 Controlled Drug</Badge></div>
                <p style={{ fontWeight:800, fontSize:15 }}>{cd.name}</p>
                <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>
                  <span style={{ fontFamily:MONO, color:C.accent }}>{cd.time}</span> · {cd.route} · Stock: <strong style={{ color: cd.stock <= 5 ? C.red : C.text }}>{cd.stock}</strong>
                </p>
              </div>
              <Badge color={cd.status === "administered" ? C.accent : C.amber}>{cd.status === "administered" ? "✅ Given" : "⏳ Pending"}</Badge>
            </div>
            {cd.status === "administered" && (
              <div style={{ background:C.accentGlow, border:`1px solid ${C.accent}33`, borderRadius:10, padding:10, marginBottom:8 }}>
                <p style={{ fontSize:11, color:C.accent }}>Administered at {cd.adminTime}</p>
                <p style={{ fontSize:11, color:C.muted }}>Given by: <strong style={{ color:C.text }}>{cd.adminBy}</strong> ✍️</p>
                <p style={{ fontSize:11, color:C.muted }}>Witnessed by: <strong style={{ color:C.text }}>{cd.witnessBy}</strong> ✍️</p>
                {cd.note && <p style={{ fontSize:11, color:C.muted, fontStyle:"italic", marginTop:4 }}>{cd.note}</p>}
                <p style={{ fontSize:11, color:C.muted }}>Stock remaining after: {cd.stock}</p>
              </div>
            )}
            {cd.status === "pending" && rec !== i && (
              <button onClick={() => startRec(i)} style={{ marginTop:8, width:"100%", background:C.red+"15", border:`1px solid ${C.red}`, color:C.red, borderRadius:10, padding:"9px 0", fontSize:12, fontWeight:800, cursor:"pointer", outline:"none" }}>
                Record CD Administration — 2 Staff Required →
              </button>
            )}
            {rec === i && (
              <div style={{ marginTop:12, borderTop:`1px solid ${C.border}`, paddingTop:14, animation:"fadeUp .25s ease" }}>
                <p style={{ fontSize:12, fontWeight:800, color:C.red, marginBottom:12 }}>⚠️ BOTH staff members must be physically present and sign</p>
                <Sel label="Administering Staff" value={adminName} onChange={e => setAdmin(e.target.value)}
                  options={STAFF_LIST.map(s => ({ value:s.name, label:`${s.name} — ${s.role}` }))} />
                <Sel label="Witness Staff *" value={witness} onChange={e => setWitness(e.target.value)}
                  options={[{ value:"", label:"— Select witness —" }, ...STAFF_LIST.filter(s => s.name !== adminName).map(s => ({ value:s.name, label:`${s.name} — ${s.role}` }))]} />
                <FormField label="Stock Count After Administration">
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <p style={{ fontSize:12, color:C.muted }}>Was: <strong style={{ color:C.text }}>{cd.stock}</strong></p>
                    <span style={{ color:C.muted }}>→</span>
                    <input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="Count now"
                      style={{ flex:1, background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"7px 10px", color:C.text, fontSize:13, outline:"none" }} />
                  </div>
                </FormField>
                <Inp label="Notes (optional)" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Taken willingly. No adverse reaction observed." />
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
                  <SigBox label="Administering Staff" name={adminName} signed={adminSig} onSign={() => setAS(true)} color={C.accent} />
                  <SigBox label="Witness" name={witness} signed={witSig} onSign={() => { if (!witness) { alert("Select a witness first."); return; } setWS(true); }} color={C.blue} />
                </div>
                {adminSig && witSig && <Alert icon="✅" title="Both signatures confirmed — ready to save." color={C.accent} />}
                <div style={{ display:"flex", gap:8, marginTop:10 }}>
                  <Btn outline color={C.muted} onClick={() => setRec(null)}>Cancel</Btn>
                  <Btn full color={adminSig && witSig ? C.accent : C.muted} disabled={!adminSig || !witSig} onClick={() => save(i)}>Save CD Record ✍️✍️</Btn>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CARE PLAN TAB
// ─────────────────────────────────────────────────────────────────────────────
function CarePlanTab({ resident, user, onUpdate }) {
  const cp   = resident.carePlanData || {};
  const isKW = resident.keyWorker === user.name || user.role === "Registered Manager";
  const [editing, setEditing]   = useState(false);
  const [draft, setDraft]       = useState({ ...cp });
  const [aiLoading, setAiLoad]  = useState(false);
  const [aiDraft, setAiDraft]   = useState("");

  async function generateAI() {
    setAiLoad(true); setAiDraft("");
    const r = await callClaude(
      `Generate a professional UK residential care home care plan narrative for ${resident.name} (${resident.room}, DOB ${resident.dob}) based ONLY on this information:
Allergies: ${resident.allergies.join(", ") || "None"} | Risks: ${resident.risks.join(", ") || "None"}
Diagnoses: ${draft.diagnoses} | Support: ${draft.support} | Mobility: ${draft.mobility}
Personal care: ${draft.personalCare} | Eating: ${draft.eating} | Continence: ${draft.continence}
Sleep: ${draft.sleep} | DNR: ${draft.dnr} | Capacity: ${draft.capacity} | DoLS: ${draft.dols}
Likes: ${draft.likes} | Dislikes: ${draft.dislikes} | Behaviour: ${draft.behaviourNotes}
Falls risk: ${draft.fallsRisk} | Skin risk: ${draft.skinRisk} | Nutrition risk: ${draft.nutritionRisk}
Write a care plan covering: overview, daily living support, health considerations, communication, wellbeing, risk management.`,
      "Write only factual care plan content. Never add information not explicitly provided."
    );
    setAiDraft(r); setAiLoad(false);
  }

  function save() {
    onUpdate(resident.id, "carePlanData", { ...draft, lastUpdated:new Date().toLocaleString("en-GB"), lastUpdatedBy:user.name });
    setEditing(false);
  }

  function printCarePlan() {
    const now = new Date().toLocaleString("en-GB");
    const lines = [
      "═══════════════════════════════════════════════════",
      "           CareNote Pro — CARE PLAN",
      "                 CONFIDENTIAL",
      "═══════════════════════════════════════════════════",
      `Resident: ${resident.name}`,
      `Room: ${resident.room}   DOB: ${resident.dob}`,
      `NHS No: ${resident.nhsNo || "Not recorded"}`,
      `GP: ${resident.gp}  Tel: ${resident.gpPhone}`,
      `Key Worker: ${resident.keyWorker}`,
      `Emergency Contact: ${resident.emergency}`,
      `Allergies: ${resident.allergies.join(", ") || "None known"}`,
      `Risk Factors: ${resident.risks.join(", ") || "None recorded"}`,
      "", "── SERVICE USER NEEDS ──────────────────────────────",
      "What does this person need support with:",
      cp.supportNeeds || "Not recorded",
      "",
      "How staff should support this person:",
      cp.howStaffSupport || "Not recorded",
      "", "── CARE NEEDS ──────────────────────────────────────",
      `Support Level: ${cp.support}`, `Mobility: ${cp.mobility}`,
      `Personal Care: ${cp.personalCare}`, `Eating & Drinking: ${cp.eating}`,
      `Continence: ${cp.continence}`, `Sleep: ${cp.sleep}`,
      "", "── HEALTH & MEDICAL ────────────────────────────────",
      `Diagnoses: ${cp.diagnoses}`, `DNR Status: ${cp.dnr}`,
      `Mental Capacity: ${cp.capacity}`, `DoLS: ${cp.dols}`,
      "", "── RISK ASSESSMENTS ────────────────────────────────",
      `Falls Risk: ${cp.fallsRisk}`, `Skin Integrity Risk: ${cp.skinRisk}`, `Nutritional Risk: ${cp.nutritionRisk}`,
      "", "── BEHAVIOUR SUPPORT ───────────────────────────────",
      cp.behaviourNotes || "Not recorded",
      "", "── WELLBEING & PREFERENCES ─────────────────────────",
      `Likes: ${cp.likes}`, `Dislikes: ${cp.dislikes}`, `Religion/Culture: ${cp.religion}`,
      "", "── COMMUNICATION ───────────────────────────────────",
      resident.communication,
      "", "── REVIEW ──────────────────────────────────────────",
      `Next review: ${cp.reviewDate}`, `Reviewed by: ${cp.reviewedBy}`,
      `Last updated: ${cp.lastUpdated} by ${cp.lastUpdatedBy}`,
      "", "═══════════════════════════════════════════════════",
      `CONFIDENTIAL | CareNote Pro | Printed: ${now} | By: ${user.name}`,
      "This document must not be shared outside the care team.",
    ];
    const w = window.open("","_blank");
    w.document.write(`<html><head><title>Care Plan — ${resident.name}</title><style>body{font-family:'Courier New',monospace;font-size:12px;padding:24px;white-space:pre;color:#000;line-height:1.6;}@media print{body{font-size:10px;padding:12px;}}</style></head><body>${lines.join("\n")}<script>window.print();</script></body></html>`);
    w.document.close();
  }

  const F = ({ label, field, type = "text", options }) => (
    <div style={{ marginBottom:12 }}>
      <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:5 }}>{label}</p>
      {editing ? (
        type === "select" ?
          <select value={draft[field] || ""} onChange={e => setDraft(d => ({...d,[field]:e.target.value}))} style={{ ...inputStyle(), cursor:"pointer" }}>
            {options.map(o => <option key={o}>{o}</option>)}
          </select>
          : type === "textarea" ?
          <textarea value={draft[field] || ""} onChange={e => setDraft(d => ({...d,[field]:e.target.value}))} rows={3}
            style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 10px", color:C.text, fontSize:13, outline:"none", resize:"vertical", fontFamily:FONT }} />
          :
          <input value={draft[field] || ""} onChange={e => setDraft(d => ({...d,[field]:e.target.value}))}
            style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 10px", color:C.text, fontSize:13, outline:"none" }} />
      ) : (
        <p style={{ fontSize:13, color: cp[field] ? C.text : C.muted, lineHeight:1.5, fontStyle: cp[field] ? undefined : "italic" }}>{cp[field] || "Not recorded"}</p>
      )}
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <p style={{ fontSize:11, fontWeight:700, color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>Care Plan</p>
        <div style={{ display:"flex", gap:8 }}>
          <Btn size="sm" color={C.blue} outline onClick={printCarePlan}>🖨 Print</Btn>
          {!editing ? (
            isKW
              ? <Btn size="sm" color={C.accent} onClick={() => { setDraft({...cp}); setEditing(true); }}>✏️ Edit</Btn>
              : <span style={{ fontSize:11, color:C.amber, display:"flex", alignItems:"center", gap:4 }}>🔒 Key worker only: {resident.keyWorker}</span>
          ) : <>
            <Btn size="sm" outline color={C.muted} onClick={() => setEditing(false)}>Cancel</Btn>
            <Btn size="sm" color={C.accent} onClick={save}>Save ✍️</Btn>
          </>}
        </div>
      </div>

      <Card style={{ marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ fontSize:11, color:C.muted }}>Key Worker: <span style={{ color:C.accent, fontWeight:700 }}>{resident.keyWorker}</span>{resident.keyWorker === user.name && <span style={{ color:C.accent, fontSize:10, marginLeft:6 }}>● You</span>}</p>
            <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>Last updated: {cp.lastUpdatedBy} · {cp.lastUpdated}</p>
          </div>
          {isKW && !editing && <Badge color={C.green}>✓ You can edit</Badge>}
        </div>
      </Card>

      {/* AI Generator */}
      {isKW && (
        <div style={{ background:C.accentGlow, border:`1px solid ${C.accent}33`, borderRadius:12, padding:12, marginBottom:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <p style={{ fontSize:12, fontWeight:800, color:C.accent }}>✨ AI Care Plan Generator</p>
              <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>Draft from resident info. Always review before saving.</p>
            </div>
            <Btn size="sm" color={C.accent} onClick={generateAI} disabled={aiLoading}>{aiLoading ? <><Spin />&nbsp;Working…</> : "Generate"}</Btn>
          </div>
          {aiDraft && (
            <div style={{ background:C.surface, border:`1px solid ${C.accent}44`, borderRadius:10, padding:12, marginTop:10 }}>
              <p style={{ fontSize:11, color:C.accent, fontWeight:700, marginBottom:6 }}>AI Draft — review before copying:</p>
              <p style={{ fontSize:12, color:C.text, lineHeight:1.7, whiteSpace:"pre-wrap" }}>{aiDraft}</p>
              <Alert icon="⚠" title="Must be reviewed by key worker before saving as official record." color={C.amber} />
            </div>
          )}
        </div>
      )}

      <Section title="Service User Needs" color={C.blue}>
        <F label="What does this person need support with?" field="supportNeeds" type="textarea" />
        <F label="How staff should support this person" field="howStaffSupport" type="textarea" />
      </Section>

      <Section title="Care Needs & Support">
        <F label="Level of Support" field="support" type="select" options={["Independent","Prompting","Full Support","1:1","2:1"]} />
        <F label="Mobility" field="mobility" type="select" options={["Independent","Walking Aid","Wheelchair","Hoist","Bed-bound"]} />
        <F label="Personal Care" field="personalCare" type="select" options={["Independent","Prompting","Full Assist","Two-carer assist"]} />
        <F label="Continence" field="continence" type="select" options={["Continent","Incontinent","Catheter","Stoma"]} />
        <F label="Eating & Drinking" field="eating" type="select" options={["Independent","Prompting","Full Assist","Pureed","Thickened fluids"]} />
        <F label="Sleep & Routine" field="sleep" type="textarea" />
      </Section>

      <Section title="Health & Medical">
        <F label="Medical Diagnoses" field="diagnoses" type="textarea" />
        <F label="DNR Status" field="dnr" type="select" options={["Not recorded","Full resuscitation","DNAR in place"]} />
        <F label="Mental Capacity" field="capacity" type="select" options={["Has capacity","Lacks capacity","Variable"]} />
        <F label="DoLS Status" field="dols" type="select" options={["Not in place","In place","Under review"]} />
      </Section>

      <Section title="Risk Assessments">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:12 }}>
          {[{l:"Falls",f:"fallsRisk"},{l:"Skin",f:"skinRisk"},{l:"Nutrition",f:"nutritionRisk"}].map(r => (
            <div key={r.l} style={{ textAlign:"center" }}>
              <p style={{ fontSize:11, color:C.muted, marginBottom:6 }}>{r.l} Risk</p>
              {editing ?
                <select value={draft[r.f] || "Low"} onChange={e => setDraft(d => ({...d,[r.f]:e.target.value}))} style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:6, padding:"4px 6px", color:C.text, fontSize:12, outline:"none", width:"100%" }}>
                  {["Low","Medium","High"].map(o => <option key={o}>{o}</option>)}
                </select>
                : <RiskBadge level={cp[r.f] || "Low"} />
              }
            </div>
          ))}
        </div>
        <F label="Behaviour Support Notes" field="behaviourNotes" type="textarea" />
      </Section>

      <Section title="Wellbeing & Preferences">
        <F label="Likes & Interests" field="likes" type="textarea" />
        <F label="Dislikes & Things to Avoid" field="dislikes" type="textarea" />
        <F label="Religious / Cultural Needs" field="religion" />
      </Section>

      <Section title="Review & Sign-off">
        <F label="Next Review Date" field="reviewDate" />
        <F label="Reviewed By" field="reviewedBy" />
      </Section>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AI TAB
// ─────────────────────────────────────────────────────────────────────────────
const REPORT_TYPES = [
  { id:"daily",     icon:"📋", label:"Daily Summary",          desc:"Professional daily note from all hourly entries" },
  { id:"handover",  icon:"🔁", label:"Shift Handover Report",  desc:"Concise handover for incoming staff" },
  { id:"behaviour", icon:"🧠", label:"Behavioural Observation",desc:"Mood, behaviour and wellbeing patterns today" },
  { id:"medication",icon:"💊", label:"Medication Summary",     desc:"MAR summary — no clinical advice, no assumptions" },
  { id:"incident",  icon:"🚨", label:"Incident Summary",       desc:"Structure any incidents or concerns from notes" },
  { id:"careplan",  icon:"📄", label:"Care Plan Narrative",    desc:"AI-written professional care plan overview" },
];

const SAFEGUARDING_WORDS = ["fall","fell","injury","aggression","aggressive","self-harm","safeguarding","missing","unexplained","distressed","unresponsive","collapsed"];

function AITab({ resident }) {
  const [sel, setSel]       = useState(null);
  const [output, setOutput] = useState("");
  const [loading, setLoad]  = useState(false);
  const [approved, setApproved] = useState(false);

  async function generate(rt) {
    setSel(rt); setOutput(""); setApproved(false); setLoad(true);
    const notes = resident.notes.map(n => `[${n.time}] ${n.mood} ${n.author}: ${n.text}`).join("\n");
    const meds  = resident.meds.map(m => `${m.time} — ${m.name}: ${m.status}${m.note ? ` (${m.note})` : ""}`).join("\n");
    const cp    = resident.carePlanData || {};
    const prompts = {
      daily:     `Write a professional daily support note for ${resident.name} (${resident.room}) based ONLY on:\n${notes}`,
      handover:  `Write a shift handover report for ${resident.name} for incoming staff. Based ONLY on:\nNotes:\n${notes}\nMAR:\n${meds}`,
      behaviour: `Write a behavioural observation summary for ${resident.name} based ONLY on:\n${notes}`,
      medication:`Write a medication summary for ${resident.name}. Do NOT assume anything not recorded. No clinical advice:\n${meds}`,
      incident:  `Identify any incidents or concerns for ${resident.name}. Only use what is in the notes:\n${notes}`,
      careplan:  `Write a care plan summary for ${resident.name} using ONLY: Allergies:${resident.allergies.join(",")||"None"} Risks:${resident.risks.join(",")||"None"} Diagnoses:${cp.diagnoses} Support:${cp.support} Mobility:${cp.mobility} Eating:${cp.eating} Likes:${cp.likes} Dislikes:${cp.dislikes}`,
    };
    const r = await callClaude(prompts[rt.id]);
    setOutput(r); setLoad(false);
  }

  const rt = REPORT_TYPES.find(r => r.id === sel?.id);
  const hasSafeguarding = output && SAFEGUARDING_WORDS.some(w => output.toLowerCase().includes(w));

  return (
    <div>
      <Alert icon="✨" title="AI Safety: AI only summarises existing notes. Never invents information. Never assumes medications given. Never gives clinical advice." color={C.accent} />
      <div style={{ height:14 }} />

      {!output && !loading && (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {REPORT_TYPES.map(rt => (
            <button key={rt.id} onClick={() => generate(rt)}
              style={{ display:"flex", alignItems:"center", gap:12, textAlign:"left", background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:14, cursor:"pointer", transition:"all .15s", width:"100%", outline:"none" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent+"66"; e.currentTarget.style.background = C.card2; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border;     e.currentTarget.style.background = C.card;  }}>
              <span style={{ fontSize:24, flexShrink:0 }}>{rt.icon}</span>
              <div>
                <p style={{ fontWeight:800, fontSize:13 }}>{rt.label}</p>
                <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>{rt.desc}</p>
              </div>
              <span style={{ marginLeft:"auto", color:C.muted, fontSize:20 }}>›</span>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div style={{ textAlign:"center", padding:"40px 0" }}>
          <Spin /><p style={{ color:C.muted, fontSize:13, marginTop:12 }}>Generating {rt?.label}…</p>
        </div>
      )}

      {output && !loading && (
        <div style={{ animation:"fadeUp .3s ease" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <p style={{ fontSize:14, fontWeight:800 }}>{rt?.icon} {rt?.label}</p>
            <Btn size="sm" outline color={C.muted} onClick={() => { setOutput(""); setSel(null); setApproved(false); }}>← Back</Btn>
          </div>
          {hasSafeguarding && (
            <Alert icon="🚨" title="SAFEGUARDING KEYWORD DETECTED" body="Review immediately and follow your safeguarding procedure." color={C.red} />
          )}
          {approved && <Alert icon="✅" title="Approved & saved to Handovers" color={C.accent} />}
          <div style={{ background:C.card, border:`1px solid ${C.accent}33`, borderRadius:14, padding:14, margin:"10px 0" }}>
            <p style={{ fontSize:13, lineHeight:1.8, whiteSpace:"pre-wrap", color:C.text }}>{output}</p>
          </div>
          <Alert icon="⚠️" title="Always review before approving. Do not use as official record without staff sign-off." color={C.amber} />
          {!approved && (
            <div style={{ display:"flex", gap:8, marginTop:10 }}>
              <Btn full color={C.accent} onClick={() => setApproved(true)}>✅ Approve & Save</Btn>
              <Btn outline color={C.muted} onClick={() => setOutput("")}>✕ Discard</Btn>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRINT TAB
// ─────────────────────────────────────────────────────────────────────────────
function PrintTab({ resident, user }) {
  const [sel, setSel] = useState([]);
  const opts = [
    { id:"notes",    icon:"📝", label:"Daily Notes",       count:`${resident.notes.length} entries` },
    { id:"mar",      icon:"💊", label:"Medication (MAR)",  count:`${resident.meds.length} medications` },
    { id:"cd",       icon:"⚠️", label:"Controlled Drugs",  count:`${(resident.controlledDrugs||[]).length} CDs` },
    { id:"careplan", icon:"📋", label:"Care Plan",         count:"Full care plan" },
    { id:"handover", icon:"🔁", label:"Shift Handover",    count:"Today" },
    { id:"all",      icon:"📄", label:"Full Daily Report", count:"All of the above" },
  ];

  function toggle(id) {
    if (id === "all") { setSel(["all"]); return; }
    setSel(s => s.includes("all") ? [id] : s.includes(id) ? s.filter(x => x !== id) : [...s.filter(x => x !== "all"), id]);
  }

  function printReport() {
    const now      = new Date().toLocaleString("en-GB");
    const sections = sel.includes("all") ? ["notes","mar","cd","careplan"] : sel;
    const cp       = resident.carePlanData || {};
    const lines    = [
      "═══════════════════════════════════════════════════",
      "       CareNote Pro — Daily Care Report",
      "                CONFIDENTIAL",
      "═══════════════════════════════════════════════════",
      `Resident: ${resident.name}    Room: ${resident.room}`,
      `DOB: ${resident.dob}    NHS: ${resident.nhsNo || "Not recorded"}`,
      `Generated by: ${user.name}    ${now}`,
      "═══════════════════════════════════════════════════",
    ];
    if (sections.includes("notes")) {
      lines.push("","── DAILY NOTES ───────────────────────────────────");
      resident.notes.forEach(n => lines.push(`\n[${n.time}]  ${n.mood}  ${n.author}`, n.text, `Tags: ${n.tags?.join(", ") || "None"}`, n.edited ? `Edited: ${n.editedAt} by ${n.editedBy}` : "", "─".repeat(50)));
    }
    if (sections.includes("mar")) {
      lines.push("","── MEDICATION ADMINISTRATION RECORD ──────────────","NOTE: All entries manually recorded. AI never assumes medication given.");
      resident.meds.forEach(m => lines.push(`\n${m.name} | ${m.route} | Due: ${m.time}`, `Status: ${m.status.toUpperCase()}${m.by ? ` | By: ${m.by}${m.sig ? " ✍️" : ""}` : ""}${m.sigTime ? ` at ${m.sigTime}` : ""}`, m.note ? `Note: ${m.note}` : "", "─".repeat(50)));
    }
    if (sections.includes("cd") && (resident.controlledDrugs || []).length > 0) {
      lines.push("","── CONTROLLED DRUGS REGISTER ─────────────────────");
      (resident.controlledDrugs || []).forEach(cd => lines.push(`\n[SCHEDULE 2] ${cd.name} | ${cd.route} | Due: ${cd.time}`, `Status: ${cd.status.toUpperCase()}`, cd.adminBy ? `Given by: ${cd.adminBy} ✍️` : "", cd.witnessBy ? `Witnessed: ${cd.witnessBy} ✍️` : "", `Stock remaining: ${cd.stock}`, "─".repeat(50)));
    }
    if (sections.includes("careplan")) {
      lines.push("","── CARE PLAN SUMMARY ──────────────────────────────", `Support: ${cp.support}`, `Mobility: ${cp.mobility}`, `Personal care: ${cp.personalCare}`, `Eating: ${cp.eating}`, `Continence: ${cp.continence}`, `Diagnoses: ${cp.diagnoses}`, `DNR: ${cp.dnr}`, `Capacity: ${cp.capacity}`, `DoLS: ${cp.dols}`, `Falls risk: ${cp.fallsRisk}`, `Skin risk: ${cp.skinRisk}`, `Nutrition risk: ${cp.nutritionRisk}`, `Review date: ${cp.reviewDate}`, `Reviewed by: ${cp.reviewedBy}`);
    }
    lines.push("","═══════════════════════════════════════════════════", `CONFIDENTIAL | CareNote Pro | Printed: ${now} | By: ${user.name}`, "This document must not be shared outside the care team without authorisation.");
    const w = window.open("","_blank");
    w.document.write(`<html><head><title>${resident.name} — Daily Report</title><style>body{font-family:'Courier New',monospace;font-size:11px;padding:24px;white-space:pre;color:#000;line-height:1.6;}@media print{body{font-size:10px;padding:10px;}}</style></head><body>${lines.join("\n")}<script>window.print();</script></body></html>`);
    w.document.close();
  }

  return (
    <div>
      <p style={{ fontSize:11, fontWeight:700, color:C.muted, letterSpacing:1.5, textTransform:"uppercase", marginBottom:6 }}>Print / Export</p>
      <p style={{ fontSize:12, color:C.muted, marginBottom:14 }}>Select sections, then tap Generate. Browser print dialog opens automatically.</p>
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:14 }}>
        {opts.map(o => {
          const active = sel.includes(o.id) || sel.includes("all");
          return (
            <button key={o.id} onClick={() => toggle(o.id)}
              style={{ display:"flex", alignItems:"center", gap:12, textAlign:"left", background: active ? C.accentGlow : C.card, border:`1px solid ${active ? C.accent : C.border}`, borderRadius:12, padding:"10px 14px", cursor:"pointer", transition:"all .15s", width:"100%", outline:"none" }}>
              <span style={{ fontSize:20 }}>{o.icon}</span>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:700, fontSize:13, color: active ? C.accent : C.text }}>{o.label}</p>
                <p style={{ fontSize:11, color:C.muted, marginTop:1 }}>{o.count}</p>
              </div>
              <span style={{ fontSize:18, color: active ? C.accent : C.border }}>{active ? "✓" : "○"}</span>
            </button>
          );
        })}
      </div>
      <Alert icon="📱" title="Phone: Share → Print or Save as PDF. Desktop: Ctrl+P / Cmd+P." color={C.blue} />
      <div style={{ marginTop:12 }}>
        <Btn full size="lg" color={sel.length > 0 ? C.accent : C.muted} disabled={sel.length === 0} onClick={printReport}>🖨 Generate Report</Btn>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RESIDENT SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function ResidentScreen({ resident, user, onBack, onUpdate }) {
  const [tab, setTab] = useState("notes");
  const TABS = [
    { id:"notes",    label:"📝 Notes" },
    { id:"mar",      label:"💊 MAR" },
    { id:"cd",       label:"⚠️ CD" },
    { id:"careplan", label:"📋 Care Plan" },
    { id:"ai",       label:"✨ AI" },
    { id:"print",    label:"🖨 Print" },
  ];

  return (
    <div style={{ animation:"fadeUp .3s ease" }}>
      {/* Top bar */}
      <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"12px 20px", display:"flex", gap:12, alignItems:"center", position:"sticky", top:0, zIndex:20 }}>
        <button onClick={onBack} style={{ background:"none", border:"none", color:C.muted, fontSize:26, cursor:"pointer", padding:"0 4px", lineHeight:1, outline:"none" }}>‹</button>
        <Av initials={resident.initials} color={resident.color} size={38} />
        <div style={{ flex:1 }}>
          <p style={{ fontWeight:800, fontSize:15 }}>{resident.name}</p>
          <p style={{ fontSize:11, color:C.muted }}>{resident.room} · DOB {resident.dob}</p>
        </div>
        <Badge color={C.accent}>Active</Badge>
      </div>

      {/* Risk strip */}
      {(resident.risks.length > 0 || resident.allergies.length > 0) && (
        <div style={{ background:"#160808", borderBottom:`1px solid ${C.red}22`, padding:"6px 20px", display:"flex", gap:6, flexWrap:"wrap" }}>
          {resident.risks.map(r => <Badge key={r} color={C.red}>⚠ {r}</Badge>)}
          {resident.allergies.map(a => <Badge key={a} color={C.amber}>🚫 {a}</Badge>)}
        </div>
      )}

      {/* Tab bar */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.border}`, background:C.surface, overflowX:"auto" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ flex:1, padding:"10px 6px", border:"none", background:"none", cursor:"pointer", fontSize:10, fontWeight:800, textTransform:"uppercase", letterSpacing:0.5, color: tab === t.id ? C.accent : C.muted, borderBottom:`2px solid ${tab === t.id ? C.accent : "transparent"}`, whiteSpace:"nowrap", transition:"color .15s", outline:"none" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ overflowY:"auto", height:"calc(100vh - 210px)", padding:"16px 20px 80px" }}>
        {tab === "notes"    && <NotesTab    resident={resident} user={user} onUpdate={onUpdate} />}
        {tab === "mar"      && <MARTab      resident={resident} user={user} onUpdate={onUpdate} />}
        {tab === "cd"       && <CDTab       resident={resident} user={user} onUpdate={onUpdate} />}
        {tab === "careplan" && <CarePlanTab resident={resident} user={user} onUpdate={onUpdate} />}
        {tab === "ai"       && <AITab       resident={resident} />}
        {tab === "print"    && <PrintTab    resident={resident} user={user} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SHIFTS SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function ShiftsScreen({ user, shifts, onAddShift, onToggleShift, onRemoveShift }) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter]   = useState("09/05/2026");
  const [nS, setNS]           = useState({ staffId:"S1", date:"09/05/2026", shiftType:SHIFT_TYPES[0], start:"07:00", end:"15:00", notes:"" });

  function calcH(s, e) {
    const [sh,sm] = s.split(":").map(Number);
    const [eh,em] = e.split(":").map(Number);
    let m = (eh*60+em) - (sh*60+sm);
    if (m < 0) m += 1440;
    return Math.round(m / 60 * 10) / 10;
  }

  function addShift() {
    const st = STAFF_LIST.find(s => s.id === nS.staffId);
    const newShift = { id:"SH"+Date.now(), staffId:nS.staffId, staffName:st.name, date:nS.date||filter, shift:nS.shiftType, start:nS.start, end:nS.end, hours:calcH(nS.start,nS.end), notes:nS.notes, status:"scheduled" };
    onAddShift(newShift);
    setShowAdd(false);
  }

  function toggle(id) { onToggleShift(id); }
  function remove(id)  { if (window.confirm("Remove this shift?")) onRemoveShift(id); }

  const filtered = shifts.filter(s => !filter || s.date === filter);
  const totalH   = filtered.reduce((a,s) => a + s.hours, 0);
  const SC = { active:C.accent, scheduled:C.amber, completed:C.muted };
  const SL = { active:"● On Shift", scheduled:"◌ Scheduled", completed:"✓ Completed" };

  return (
    <div style={{ paddingBottom:80 }}>
      <div style={{ padding:"20px 20px 0", marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div>
            <p style={{ fontWeight:900, fontSize:20 }}>📅 Shift Cover</p>
            <p style={{ fontSize:12, color:C.muted, marginTop:2 }}>Staff hours and rota management</p>
          </div>
          <Btn size="sm" onClick={() => setShowAdd(a => !a)}>+ Add Shift</Btn>
        </div>

        <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:14 }}>
          <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, flexShrink:0 }}>Date:</p>
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="DD/MM/YYYY"
            style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:8, padding:"7px 10px", color:C.text, fontSize:13, outline:"none" }} />
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:16 }}>
          {[
            { l:"On Shift",    v:filtered.filter(s=>s.status==="active").length, c:C.accent },
            { l:"Staff Today", v:filtered.length,                                 c:C.blue   },
            { l:"Total Hours", v:totalH,                                          c:C.amber  },
          ].map(s => (
            <div key={s.l} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:"12px 8px", textAlign:"center" }}>
              <p style={{ fontSize:22, fontWeight:900, color:s.c, fontFamily:MONO }}>{s.v}</p>
              <p style={{ fontSize:10, color:C.muted, marginTop:2 }}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      {showAdd && (
        <div style={{ background:C.card2, border:`1px solid ${C.accent}44`, borderRadius:16, padding:14, margin:"0 20px 16px", animation:"fadeUp .2s ease" }}>
          <p style={{ fontWeight:800, fontSize:13, color:C.accent, marginBottom:12 }}>Add New Shift</p>
          <Sel label="Staff Member" value={nS.staffId} onChange={e => setNS(n => ({...n,staffId:e.target.value}))} options={STAFF_LIST.map(s => ({ value:s.id, label:`${s.name} — ${s.role}` }))} />
          <Sel label="Shift Type" value={nS.shiftType} onChange={e => setNS(n => ({...n,shiftType:e.target.value}))} options={SHIFT_TYPES} />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
            <div>
              <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:5 }}>Start</p>
              <input type="time" value={nS.start} onChange={e => setNS(n => ({...n,start:e.target.value}))} style={{ ...inputStyle(), cursor:"pointer" }} />
            </div>
            <div>
              <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:5 }}>End</p>
              <input type="time" value={nS.end} onChange={e => setNS(n => ({...n,end:e.target.value}))} style={{ ...inputStyle(), cursor:"pointer" }} />
            </div>
          </div>
          <Inp label="Notes (optional)" value={nS.notes} onChange={e => setNS(n => ({...n,notes:e.target.value}))} placeholder="e.g. Covering for Priya" />
          <div style={{ display:"flex", gap:8 }}>
            <Btn outline color={C.muted} onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn full color={C.accent} onClick={addShift}>Add to Rota</Btn>
          </div>
        </div>
      )}

      <div style={{ padding:"0 20px", display:"flex", flexDirection:"column", gap:10 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign:"center", padding:"30px 0", color:C.muted }}>
            <p style={{ fontSize:36, marginBottom:8 }}>📅</p>
            <p style={{ fontSize:13 }}>No shifts recorded for this date.</p>
          </div>
        )}
        {filtered.map(sh => {
          const sm = STAFF_LIST.find(s => s.id === sh.staffId);
          return (
            <div key={sh.id} style={{ background:C.card, border:`1px solid ${sh.status==="active" ? (sm?.color||C.accent)+"66" : C.border}`, borderRadius:14, padding:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  <Av initials={sh.staffName.split(" ").map(w=>w[0]).join("")} color={sm?.color||C.accent} size={38} />
                  <div>
                    <p style={{ fontWeight:800, fontSize:14 }}>{sh.staffName}</p>
                    <p style={{ fontSize:11, color:C.muted, marginTop:1 }}>{sm?.role}</p>
                  </div>
                </div>
                <span style={{ fontSize:11, fontWeight:700, color:SC[sh.status] }}>{SL[sh.status]}</span>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, marginBottom:sh.notes ? 8 : 0 }}>
                <div style={{ background:C.surface, borderRadius:8, padding:"6px 8px" }}><p style={{ fontSize:10, color:C.muted }}>Time</p><p style={{ fontSize:11, fontWeight:700, fontFamily:MONO, marginTop:1 }}>{sh.start}–{sh.end}</p></div>
                <div style={{ background:C.surface, borderRadius:8, padding:"6px 8px" }}><p style={{ fontSize:10, color:C.muted }}>Hours</p><p style={{ fontSize:12, fontWeight:900, color:C.accent, fontFamily:MONO, marginTop:1 }}>{sh.hours}h</p></div>
                <div style={{ background:C.surface, borderRadius:8, padding:"6px 8px" }}><p style={{ fontSize:10, color:C.muted }}>Type</p><p style={{ fontSize:10, fontWeight:700, marginTop:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{sh.shift.split("(")[0].trim()}</p></div>
              </div>
              {sh.notes && <p style={{ fontSize:11, color:C.muted, fontStyle:"italic", marginBottom:8 }}>{sh.notes}</p>}
              <div style={{ display:"flex", gap:8, marginTop:10 }}>
                <Btn full size="sm" outline color={C.muted} onClick={() => toggle(sh.id)}>
                  {sh.status==="active" ? "Mark Complete" : sh.status==="scheduled" ? "Mark Active" : "Mark Scheduled"}
                </Btn>
                <Btn size="sm" outline color={C.red} onClick={() => remove(sh.id)}>Remove</Btn>
              </div>
            </div>
          );
        })}

        {filtered.length > 0 && (
          <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:14, marginTop:4 }}>
            <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>Hours Summary</p>
            {STAFF_LIST.map(st => {
              const ss = filtered.filter(s => s.staffId === st.id);
              if (!ss.length) return null;
              const total = ss.reduce((a,s) => a + s.hours, 0);
              return (
                <div key={st.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                  <Av initials={st.name.split(" ").map(w=>w[0]).join("")} color={st.color} size={28} />
                  <div style={{ flex:1 }}><p style={{ fontSize:12, fontWeight:700 }}>{st.name}</p></div>
                  <span style={{ fontFamily:MONO, fontSize:14, fontWeight:900, color:C.accent }}>{total}h</span>
                </div>
              );
            })}
            <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:8, marginTop:4, display:"flex", justifyContent:"space-between" }}>
              <p style={{ fontSize:12, fontWeight:700, color:C.muted }}>Total shift hours</p>
              <p style={{ fontFamily:MONO, fontSize:14, fontWeight:900, color:C.amber }}>{totalH}h</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD RESIDENT
// ─────────────────────────────────────────────────────────────────────────────
function AddResidentForm({ user, onSave, onCancel }) {
  const [step, setStep] = useState(1);
  const [f, setF]       = useState({ name:"", room:"", dob:"", nhsNo:"", gp:"", gpPhone:"", allergies:"", risks:"", communication:"", carePlan:"", behaviour:"", emergency:"", color:AVATAR_COLORS[0] });
  const [errors, setErrors] = useState({});

  const set = (k, v) => { setF(x => ({...x,[k]:v})); setErrors(e => ({...e,[k]:null})); };

  function validate1() {
    const e = {};
    if (!f.name.trim())  e.name = "Required";
    if (!f.room.trim())  e.room = "Required";
    if (!f.dob.trim())   e.dob  = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function save() {
    const initials = f.name.trim().split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
    onSave({
      id:"R"+Date.now(), name:f.name.trim(), initials, color:f.color,
      room:f.room.trim(), dob:f.dob.trim(), nhsNo:f.nhsNo,
      gp:f.gp, gpPhone:f.gpPhone, keyWorker:user.name,
      allergies:f.allergies.split(",").map(s=>s.trim()).filter(Boolean),
      risks:f.risks.split(",").map(s=>s.trim()).filter(Boolean),
      communication:f.communication, emergency:f.emergency,
      notes:[], meds:[], controlledDrugs:[], incidents:[], aiHistory:[],
      carePlanData:{
        support:"Not recorded", mobility:"Not recorded", personalCare:"Not recorded",
        continence:"Not recorded", eating:"Not recorded", sleep:"",
        diagnoses:"", dnr:"Not recorded", capacity:"Not recorded", dols:"Not in place",
        likes:"", dislikes:"", religion:"", behaviourNotes:f.behaviour,
        supportNeeds:"", howStaffSupport:"",
        fallsRisk:"Low", skinRisk:"Low", nutritionRisk:"Low",
        reviewDate:"", reviewedBy:"",
        lastUpdated:new Date().toLocaleString("en-GB"), lastUpdatedBy:user.name,
      },
    });
  }

  const preview = f.name.trim().split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() || "?";

  return (
    <div style={{ position:"fixed", inset:0, background:"#000000cc", zIndex:100, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
      <div style={{ background:C.surface, borderRadius:"20px 20px 0 0", border:`1px solid ${C.border}`, width:"100%", maxWidth:480, maxHeight:"92vh", overflow:"hidden", display:"flex", flexDirection:"column", animation:"fadeUp .3s ease" }}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
          <div>
            <p style={{ fontWeight:900, fontSize:16 }}>Add New Resident</p>
            <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>Step {step} of 2 — {step===1 ? "Basic Details" : "Care & Contact"}</p>
          </div>
          <button onClick={onCancel} style={{ background:"none", border:"none", color:C.muted, fontSize:24, cursor:"pointer", outline:"none" }}>✕</button>
        </div>

        <div style={{ display:"flex", gap:6, padding:"10px 20px 0", flexShrink:0 }}>
          {[1,2].map(n => <div key={n} style={{ flex:1, height:3, borderRadius:99, background:n<=step ? C.accent : C.border, transition:"background .3s" }}/>)}
        </div>

        <div style={{ overflowY:"auto", padding:"14px 20px", flex:1 }}>
          {step === 1 ? (
            <>
              <div style={{ marginBottom:14 }}>
                <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:8 }}>Profile Colour</p>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:10 }}>
                  {AVATAR_COLORS.map(c => (
                    <button key={c} onClick={() => set("color",c)} style={{ width:30, height:30, borderRadius:"50%", background:c+"33", border:`2px solid ${f.color===c ? c : C.border}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .15s", outline:"none" }}>
                      {f.color===c && <span style={{ fontSize:13, color:c, fontWeight:900 }}>✓</span>}
                    </button>
                  ))}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:12, background:C.card, borderRadius:12, padding:"10px 14px", border:`1px solid ${f.color}44` }}>
                  <Av initials={preview} color={f.color} size={42} />
                  <div>
                    <p style={{ fontWeight:800, fontSize:13 }}>{f.name || "Resident Name"}</p>
                    <p style={{ fontSize:11, color:C.muted }}>{f.room || "Room —"} · {f.dob || "DOB —"}</p>
                  </div>
                </div>
              </div>
              <Inp label="Full Name"    value={f.name}      onChange={e=>set("name",e.target.value)}      placeholder="e.g. John Hargreaves"    required error={errors.name} />
              <Inp label="Room"         value={f.room}      onChange={e=>set("room",e.target.value)}      placeholder="e.g. Room 4"              required error={errors.room} />
              <Inp label="Date of Birth"value={f.dob}       onChange={e=>set("dob",e.target.value)}       placeholder="e.g. 12 Mar 1962"         required error={errors.dob}  />
              <Inp label="NHS Number"   value={f.nhsNo}     onChange={e=>set("nhsNo",e.target.value)}     placeholder="e.g. NHS 123 456 7890"    hint="Optional" />
              <Inp label="Allergies"    value={f.allergies} onChange={e=>set("allergies",e.target.value)} placeholder="e.g. Penicillin, Latex"   hint="Separate with commas" />
              <Inp label="Risk Factors" value={f.risks}     onChange={e=>set("risks",e.target.value)}     placeholder="e.g. Falls risk, Choking" hint="Separate with commas" />
            </>
          ) : (
            <>
              <Inp label="GP Name"          value={f.gp}            onChange={e=>set("gp",e.target.value)}            placeholder="e.g. Dr. Sarah Okonkwo" />
              <Inp label="GP Phone"         value={f.gpPhone}       onChange={e=>set("gpPhone",e.target.value)}       placeholder="e.g. 0161 234 5678" />
              <Inp label="Emergency Contact" value={f.emergency}    onChange={e=>set("emergency",e.target.value)}     placeholder="e.g. Patricia (wife) — 07700 900123" />
              <Tex label="Communication Needs"  value={f.communication} onChange={e=>set("communication",e.target.value)} placeholder="How the resident communicates…" />
              <Tex label="Care Plan Summary"    value={f.carePlan}      onChange={e=>set("carePlan",e.target.value)}      placeholder="Brief overview of care needs…" />
              <Tex label="Behaviour Support"    value={f.behaviour}     onChange={e=>set("behaviour",e.target.value)}     placeholder="Any behaviour support strategies…" />
              <Alert icon="💡" title={`You will be assigned as Key Worker. Complete the full care plan from the Care Plan tab after saving.`} color={C.accent} />
            </>
          )}
        </div>

        <div style={{ padding:"12px 20px 20px", borderTop:`1px solid ${C.border}`, display:"flex", gap:10, flexShrink:0 }}>
          {step === 1 ? (
            <>
              <Btn outline color={C.muted} onClick={onCancel}>Cancel</Btn>
              <Btn full color={C.accent} onClick={() => { if (validate1()) setStep(2); }}>Next — Contact & Care →</Btn>
            </>
          ) : (
            <>
              <Btn outline color={C.muted} onClick={() => setStep(1)}>← Back</Btn>
              <Btn full color={C.accent} onClick={save}>✅ Add Resident</Btn>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEEDBACK PANEL (Settings)
// ─────────────────────────────────────────────────────────────────────────────
function FeedbackPanel({ user }) {
  const [open, setOpen]         = useState(false);
  const [done, setDone]         = useState(false);
  const [saving, setSaving]     = useState(false);
  const [rating, setRating]     = useState(0);
  const [category, setCategory] = useState("");
  const [message, setMessage]   = useState("");
  const [email, setEmail]       = useState(user?.email || "");
  const [errMsg, setErrMsg]     = useState("");

  const CATEGORIES = ["🐛 Bug","💡 Feature idea","✨ Praise","⚠ Concern","❓ Question","Other"];

  async function submit() {
    if (!message.trim()) return;
    setSaving(true);
    setErrMsg("");
    const res = await saveFeedback({
      name:     user?.name || null,
      email:    email || null,
      role:     user?.role || null,
      rating:   rating || null,
      category: category || null,
      message:  message.trim(),
      page:     "Settings",
    });
    setSaving(false);
    if (res.ok) {
      setDone(true);
      setMessage(""); setRating(0); setCategory("");
    } else {
      setErrMsg(res.error || "Could not send feedback. Please try again.");
    }
  }

  return (
    <Section title="Send Feedback" color={C.purple}>
      {done ? (
        <div style={{ textAlign:"center", padding:"8px 0" }}>
          <div style={{ fontSize:36, marginBottom:6 }}>🙏</div>
          <p style={{ fontWeight:800, color:C.purple, marginBottom:4 }}>Thank you!</p>
          <p style={{ fontSize:12, color:C.muted }}>Your feedback has been saved — Semiu will read every one.</p>
          <div style={{ marginTop:12 }}>
            <Btn size="sm" outline color={C.purple} onClick={() => setDone(false)}>Send another</Btn>
          </div>
        </div>
      ) : !open ? (
        <>
          <p style={{ fontSize:12, color:C.muted, lineHeight:1.6, marginBottom:10 }}>
            Help shape CareNote Pro. Report a bug, suggest a feature, or share what's working — your feedback contributes to live PhD research at Teesside University.
          </p>
          <Btn full color={C.purple} onClick={() => setOpen(true)}>💬 Share Feedback</Btn>
        </>
      ) : (
        <>
          <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:6 }}>How would you rate CareNote Pro?</p>
          <div style={{ display:"flex", gap:6, marginBottom:14 }}>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setRating(n)}
                style={{ flex:1, padding:"8px 0", background: rating >= n ? C.amber+"22" : "transparent", border:`1px solid ${rating >= n ? C.amber : C.border}`, color: rating >= n ? C.amber : C.muted, borderRadius:8, fontSize:18, cursor:"pointer", outline:"none" }}>
                ⭐
              </button>
            ))}
          </div>

          <p style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.5, marginBottom:6 }}>Type</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:14 }}>
            {CATEGORIES.map(c => <Chip key={c} active={category === c} onClick={() => setCategory(c)} color={C.purple}>{c}</Chip>)}
          </div>

          <Inp label="Reply Email (optional)" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" type="email" hint="Leave blank to stay anonymous." />
          <Tex label="Your Feedback" value={message} onChange={e => setMessage(e.target.value)} placeholder="What's working? What's broken? What would make CareNote Pro better?" rows={4} />

          {errMsg && (
            <div style={{ marginBottom:10 }}>
              <Alert icon="⚠" title="Could not send feedback" body={errMsg} color={C.red} />
            </div>
          )}

          <div style={{ display:"flex", gap:8, marginTop:6 }}>
            <Btn outline color={C.muted} onClick={() => setOpen(false)}>Cancel</Btn>
            <Btn full color={C.purple} onClick={submit} disabled={saving || !message.trim()}>
              {saving ? <><Spin />&nbsp;Sending…</> : "Send Feedback →"}
            </Btn>
          </div>
        </>
      )}
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BOTTOM NAV
// ─────────────────────────────────────────────────────────────────────────────
function BottomNav({ active, setActive }) {
  const items = [
    { id:"home",      icon:"🏠", label:"Home" },
    { id:"residents", icon:"👥", label:"Residents" },
    { id:"shifts",    icon:"📅", label:"Shifts" },
    { id:"ai",        icon:"✨", label:"AI" },
    { id:"settings",  icon:"⚙️", label:"Settings" },
  ];
  return (
    <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:C.surface, borderTop:`1px solid ${C.border}`, display:"flex", padding:"8px 0 14px", zIndex:30 }}>
      {items.map(item => (
        <button key={item.id} onClick={() => setActive(item.id)}
          style={{ flex:1, background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"0 4px", outline:"none" }}>
          <span style={{ fontSize:20, opacity: active === item.id ? 1 : 0.3, transition:"opacity .15s" }}>{item.icon}</span>
          <span style={{ fontSize:9, fontWeight:800, letterSpacing:0.5, color: active === item.id ? C.accent : C.muted, textTransform:"uppercase", transition:"color .15s" }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]           = useState(null);
  const [residents, setResidents] = useState([]);
  const [shifts, setShifts]       = useState([]);
  const [nav, setNav]             = useState("home");
  const [selected, setSelected]   = useState(null);
  const [showAdd, setShowAdd]     = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // ── Load data from Supabase on login ──────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    setDataLoading(true);

    Promise.all([fetchResidents(), fetchShifts()]).then(([res, sh]) => {
      // Residents — seed INIT_RESIDENTS if the table is empty
      if (res !== null && res.length === 0) {
        Promise.all(INIT_RESIDENTS.map(r => saveResident(r))).then(() => {
          setResidents(INIT_RESIDENTS);
        });
      } else {
        setResidents(res !== null ? res : INIT_RESIDENTS);
      }

      // Shifts — seed INIT_SHIFTS if the table is empty
      if (sh !== null && sh.length === 0) {
        Promise.all(INIT_SHIFTS.map(s => upsertShift(s))).then(() => {
          setShifts(INIT_SHIFTS);
        });
      } else {
        setShifts(sh !== null ? sh : INIT_SHIFTS);
      }

      setDataLoading(false);
    });
  }, [user]);

  // ── Resident mutations ────────────────────────────────────────────────────
  function updateResident(id, field, value) {
    setResidents(rs => {
      const updated = rs.map(r => r.id === id ? { ...r, [field]: value } : r);
      const resident = updated.find(r => r.id === id);
      if (resident) saveResident(resident);   // persist to Supabase
      return updated;
    });
    setSelected(sel => sel?.id === id ? { ...sel, [field]: value } : sel);
  }

  async function addResident(r) {
    await saveResident(r);
    setResidents(rs => [...rs, r]);
    setShowAdd(false);
    setSelected(r);
  }

  // ── Shift mutations ───────────────────────────────────────────────────────
  async function handleAddShift(shift) {
    await upsertShift(shift);
    setShifts(ss => [...ss, shift]);
  }

  async function handleToggleShift(id) {
    setShifts(ss => {
      const updated = ss.map(s =>
        s.id === id
          ? { ...s, status: s.status === "active" ? "completed" : s.status === "scheduled" ? "active" : "completed" }
          : s
      );
      const shift = updated.find(s => s.id === id);
      if (shift) upsertShift(shift);
      return updated;
    });
  }

  async function handleRemoveShift(id) {
    await deleteShiftById(id);
    setShifts(ss => ss.filter(s => s.id !== id));
  }

  // ─────────────────────────────────────────────────────────────────────────
  const current = selected ? residents.find(r => r.id === selected.id) : null;

  if (!user) return <LoginScreen onLogin={setUser} />;

  // Loading screen while Supabase data is fetched
  if (dataLoading) return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
      <div style={{ width:60, height:60, borderRadius:18, background:C.accent+"22", border:`2px solid ${C.accent}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>🏥</div>
      <p style={{ color:C.accent, fontWeight:900, fontSize:16, fontFamily:MONO, letterSpacing:2 }}>LOADING…</p>
      <p style={{ color:C.muted, fontSize:12 }}>Syncing with Supabase</p>
      <Spin />
    </div>
  );

  return (
    <div style={{ display:"flex", justifyContent:"center", minHeight:"100vh", background:"#04060A" }}>
      <div style={{ width:"100%", maxWidth:480, minHeight:"100vh", background:C.bg, position:"relative", boxShadow:"0 0 80px #00000099" }}>

        {/* Status bar */}
        <div style={{ background:C.surface, padding:"10px 20px 8px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:`1px solid ${C.border}`, position:"sticky", top:0, zIndex:40 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:C.accent, animation:"pulse 2.5s infinite" }}/>
            <span style={{ fontSize:12, fontWeight:900, color:C.accent, letterSpacing:2, textTransform:"uppercase", fontFamily:MONO }}>CareNote Pro</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <Badge color={C.accent}>● Synced</Badge>
            <Av initials={user.initials} color={user.color} size={28} />
            <button onClick={() => { setUser(null); setSelected(null); setNav("home"); setResidents([]); setShifts([]); }}
              style={{ background:"none", border:`1px solid ${C.border}`, color:C.muted, borderRadius:8, padding:"3px 10px", fontSize:11, cursor:"pointer", outline:"none" }}>
              Sign out
            </button>
          </div>
        </div>

        {/* Main content */}
        <div style={{ overflowY:"auto", height:"calc(100vh - 106px)" }}>
          {current ? (
            <ResidentScreen resident={current} user={user} onBack={() => setSelected(null)} onUpdate={updateResident} />
          ) : nav === "home" ? (
            <Dashboard user={user} residents={residents} shifts={shifts} onSelect={setSelected} onAdd={() => setShowAdd(true)} />
          ) : nav === "residents" ? (
            <div style={{ padding:"16px 20px 80px", animation:"fadeUp .3s ease" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                <p style={{ fontSize:11, fontWeight:700, color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>All Residents ({residents.length})</p>
                <Btn size="sm" onClick={() => setShowAdd(true)}>+ Add Resident</Btn>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {residents.map(r => (
                  <button key={r.id} onClick={() => setSelected(r)}
                    style={{ display:"flex", gap:12, alignItems:"center", width:"100%", background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:14, cursor:"pointer", textAlign:"left", transition:"all .2s", outline:"none" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = r.color+"66"; e.currentTarget.style.background = C.card2; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = C.border;     e.currentTarget.style.background = C.card;  }}>
                    <Av initials={r.initials} color={r.color} size={46} />
                    <div style={{ flex:1 }}>
                      <p style={{ fontWeight:800, fontSize:14 }}>{r.name}</p>
                      <p style={{ fontSize:11, color:C.muted, marginTop:2 }}>{r.room} · Key worker: {r.keyWorker}</p>
                      <div style={{ display:"flex", gap:4, marginTop:4, flexWrap:"wrap" }}>
                        {r.risks.slice(0,2).map(risk => <Badge key={risk} color={C.red}>{risk}</Badge>)}
                      </div>
                    </div>
                    <span style={{ marginLeft:"auto", color:C.muted, fontSize:20 }}>›</span>
                  </button>
                ))}
              </div>
            </div>
          ) : nav === "shifts" ? (
            <ShiftsScreen
              user={user}
              shifts={shifts}
              onAddShift={handleAddShift}
              onToggleShift={handleToggleShift}
              onRemoveShift={handleRemoveShift}
            />
          ) : nav === "settings" ? (
            <div style={{ padding:"24px 20px 80px", animation:"fadeUp .3s ease" }}>
              <p style={{ fontWeight:900, fontSize:20, marginBottom:20 }}>⚙️ Settings</p>
              <FeedbackPanel user={user} />
              <Section title="Logged In As">
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <Av initials={user.initials} color={user.color} size={50} />
                  <div>
                    <p style={{ fontWeight:800, fontSize:15 }}>{user.name}</p>
                    <p style={{ fontSize:12, color:C.muted, marginTop:2 }}>{user.role}</p>
                    <p style={{ fontSize:11, color:C.muted, marginTop:1 }}>{user.email}</p>
                  </div>
                </div>
              </Section>
              <Section title="About CareNote Pro">
                <InfoRow label="Version"    value="Beta 1.1 (Supabase)"         mono />
                <InfoRow label="Build date" value="May 2026" />
                <InfoRow label="Project"    value="Teesside University PhD Research" />
                <InfoRow label="Author"     value="Semiu" />
                <InfoRow label="AI Model"   value="claude-sonnet-4-20250514"    mono />
                <InfoRow label="Database"   value="Supabase (PostgreSQL)"       mono />
              </Section>
              <Section title="Demo Accounts">
                {DEMO_USERS.map(u => (
                  <div key={u.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <Av initials={u.initials} color={u.color} size={32} />
                    <div>
                      <p style={{ fontSize:12, fontWeight:700 }}>{u.name}</p>
                      <p style={{ fontSize:10, color:C.muted }}>{u.email} · {u.password}</p>
                    </div>
                  </div>
                ))}
              </Section>
              <Section title="Data & Privacy">
                <p style={{ fontSize:12, color:C.muted, lineHeight:1.6 }}>All data in this demo is fictional. Stored in Supabase (PostgreSQL). In production: AES-256 encrypted at rest, TLS 1.3 in transit, UK GDPR compliant, NHS DSPT aligned.</p>
              </Section>
              <div style={{ marginTop:16 }}>
                <Btn full size="lg" color={C.red} outline onClick={() => { setUser(null); setSelected(null); setNav("home"); setResidents([]); setShifts([]); }}>Sign Out</Btn>
              </div>
            </div>
          ) : (
            <div style={{ padding:"40px 20px", textAlign:"center", color:C.muted }}>
              <p style={{ fontSize:40, marginBottom:12 }}>✨</p>
              <p style={{ fontSize:14 }}>Select a resident to generate AI summaries</p>
              <div style={{ marginTop:16 }}><Btn color={C.accent} onClick={() => setNav("residents")}>View Residents</Btn></div>
            </div>
          )}
        </div>

        {/* FAB */}
        {!current && (
          <button onClick={() => setShowAdd(true)}
            style={{ position:"fixed", bottom:80, right:20, width:50, height:50, borderRadius:"50%", background:C.accent, color:"#000", border:"none", fontSize:26, cursor:"pointer", boxShadow:`0 4px 24px ${C.accent}66`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, zIndex:25, transition:"transform .2s", outline:"none" }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
            +
          </button>
        )}

        {showAdd && <AddResidentForm user={user} onSave={addResident} onCancel={() => setShowAdd(false)} />}
        <BottomNav active={nav} setActive={v => { setSelected(null); setNav(v); }} />
      </div>
    </div>
  );
}
