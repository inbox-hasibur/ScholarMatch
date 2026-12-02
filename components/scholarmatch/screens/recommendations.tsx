"use client";
import {useState} from "react";
import Link from "next/link";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness, Check, CheckCheck,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3, Compass,
  Copy, Download, ExternalLink, FileText, Filter, GraduationCap, LayoutDashboard, Mail,
  Menu, MessageSquareText, Plus, RefreshCw, Search, Send, Settings2, ShieldCheck, Sparkles,
  Target, TrendingUp, UploadCloud, WandSparkles, X, Zap,
} from "lucide-react";
import type {Profile} from "@/lib/data";
import {buildDraft} from "@/lib/matching";
import {scholarCandidateToProfessor,type ScholarSortMode} from "@/lib/scholar-matching";
import {first,safeURL} from "../ui";
import {useScholarMatch} from "../provider";

export default function ProfessorsScreen(){
  const [addingProfessor,setAddingProfessor]=useState(false);
  const [professorName,setProfessorName]=useState("");
  const [institution,setInstitution]=useState("");
  const [professorCountry,setProfessorCountry]=useState("");
  const [topics,setTopics]=useState("");
  const [paper,setPaper]=useState("");
  const [url,setUrl]=useState("");
  const [enrichHIndex,setEnrichHIndex]=useState(false);
  const {notify,navigate,p,ranked,liveProfessors,setLiveProfessors,
  addTracked,addRecipient,addCustomProfessor,
  profSearch,setProfSearch,researchLoading,researchError,onSearch,
  scholarTagsInput,setScholarTagsInput,activeScholarTags,scholarSortMode,setScholarSortMode,
  rankedScholar,scholarDiscoveryMeta,scholarLoading,scholarError,discoverScholar,clearScholarResults}=useScholarMatch();
  return <>

          <div className="page-heading"><div><div className="eyebrow">FIND YOUR RESEARCH FIT</div><h1>Discover your future mentor</h1><p>Discover verified-domain researchers via Google Scholar tags, search OpenAlex, or add a professor manually.</p></div><div className="header-actions"><button className="btn btn-light" onClick={()=>setAddingProfessor(value=>!value)}><Plus size={16}/> Add a professor</button><button className="btn btn-light" onClick={()=>{setLiveProfessors([]);notify("Showing sample researchers")}}><RefreshCw size={16}/> Sample view</button></div></div>
          <section className="panel scholar-panel" style={{marginBottom:20}}>
            <div className="section-head">
              <div>
                <h2>Google Scholar tag discovery &amp; ranking</h2>
                <p>Uses up to 5 research interest tags with rate-limit throttling, keeps verified email domains, scores exact/synonym tag overlap, and sorts by h-index.</p>
              </div>
              {rankedScholar.length>0&&<button className="btn btn-light btn-small" onClick={clearScholarResults}>Clear results</button>}
            </div>
            <div className="scholar-controls">
              <label className="field"><span>Research interest tags (comma-separated, up to 5)</span>
                <input className="form-control" value={scholarTagsInput??p.interests} onChange={e=>setScholarTagsInput(e.target.value)} placeholder="e.g. Natural Language Processing, Machine Learning, Multilingual AI"/>
              </label>
              <label className="field"><span>Secondary sort (after tag match)</span>
                <select className="form-control" value={scholarSortMode} onChange={e=>setScholarSortMode(e.target.value as ScholarSortMode)}>
                  <option value="highest_hindex">Highest h-index</option>
                  <option value="peer_proximity">Peer level (near my h-index{p.hIndex!=null?`: ${p.hIndex}`:""})</option>
                </select>
              </label>
            </div>
            <div className="scholar-actions-row">
              <label className="small-check">
                <input type="checkbox" checked={enrichHIndex} onChange={e=>setEnrichHIndex(e.target.checked)}/>
                Fetch h-index for top 10 verified matches (slower due to 5–10s anti-block delay)
              </label>
              <button className="btn btn-primary" disabled={scholarLoading||!activeScholarTags.length} onClick={()=>void discoverScholar({perTag:20,enrichTop:enrichHIndex?10:0})}>
                {scholarLoading?<RefreshCw size={16} className="spin"/>:<Search size={16}/>}
                {scholarLoading?"Querying Google Scholar…":"Discover via Google Scholar"}
              </button>
            </div>
            {scholarError&&<div className="error-banner" style={{marginTop:12}}>{scholarError}</div>}
            {scholarDiscoveryMeta&&<p className="fineprint" style={{marginTop:10}}>
              Discovered {scholarDiscoveryMeta.totalDiscovered} profiles · Filtered out {scholarDiscoveryMeta.filteredOutCount} without a verified email domain · Showing {rankedScholar.length} ranked matches.
            </p>}
          </section>
          {rankedScholar.length>0&&<>
            <div className="section-label-row"><div><h2>Ranked Google Scholar matches</h2><p>Hard-filtered for verified email domains · ordered by tag overlap then {scholarSortMode==="peer_proximity"?"h-index proximity":"highest h-index"}</p></div><span className="count-pill">{rankedScholar.length} verified</span></div>
            <div className="prof-grid" style={{marginBottom:26}}>{rankedScholar.map((cand,i)=>{
              const profCard=scholarCandidateToProfessor(cand);
              const priorityClass=cand.priority==="High Priority"?"priority-high":cand.priority==="Medium Priority"?"priority-medium":"priority-low";
              return <article className="prof-card" key={cand.scholarId}>
                <div className="prof-card-top">
                  <div className={`face big face-${i%4}`}>{first(cand.name)}</div>
                  <div className="prof-fit">
                    <span className={`priority-pill ${priorityClass}`}>{cand.priority}</span>
                    <strong>{cand.matchScore}<small> match</small></strong>
                  </div>
                </div>
                <h3>{cand.name}</h3>
                <p className="prof-org">{cand.affiliation||"Affiliation not listed"}</p>
                <div className="scholar-meta-row">
                  {cand.verifiedDomain&&<span className="verified-pill"><ShieldCheck size={13}/> Verified: {cand.verifiedDomain}</span>}
                  {cand.hIndex!==null&&<span className="chip">h-index {cand.hIndex}</span>}
                  {cand.citedBy!==null&&<span className="chip">{cand.citedBy.toLocaleString()} citations</span>}
                </div>
                <div className="topic-tags">
                  {cand.tags.slice(0,4).map(t=><span className="chip" key={t}>{t}</span>)}
                </div>
                {(cand.matchedTags.length>0||cand.synonymMatches.length>0)&&<p className="fineprint" style={{marginTop:8}}>
                  Matches: {[...cand.matchedTags,...cand.synonymMatches.map(s=>`${s.candidateTag} (~${s.userTag})`)].join(", ")}
                </p>}
                <div className="prof-actions">
                  <button className="btn btn-small btn-primary" onClick={()=>{addRecipient(profCard);navigate("outreach")}}><Mail size={15}/> Draft email</button>
                  <button className="btn btn-small btn-light" onClick={()=>{addTracked("professor",profCard.id,profCard.name,profCard.institution);navigate("tracker")}}><Plus size={15}/> Save</button>
                </div>
                <Link className="source-link" href={`/professors/${encodeURIComponent(profCard.id)}`}>View researcher details <ArrowRight size={13}/></Link>
                <a className="source-link" href={safeURL(cand.profileUrl)} target="_blank" rel="noreferrer">Google Scholar profile <ExternalLink size={13}/></a>
              </article>;
            })}</div>
          </>}
          <div className="research-search"><div className="research-search-icon"><Search size={22}/></div><div className="research-search-content"><label htmlFor="researchQuery">Search live publication authors via OpenAlex</label><div className="search-entry"><input id="researchQuery" value={profSearch} placeholder="e.g. multilingual NLP, computer vision, bioinformatics" onKeyDown={e=>{if(e.key==="Enter")void onSearch()}} onChange={e=>setProfSearch(e.target.value)}/><button className="btn btn-primary" disabled={researchLoading} onClick={onSearch}>{researchLoading?<RefreshCw size={16} className="spin"/>:<Search size={16}/>} {researchLoading?"Searching...":"Search OpenAlex"}</button></div><small>Research authorship is evidence of publications, not of open supervision positions or scholarships.</small></div></div>
          {researchError&&<div className="error-banner">{researchError}</div>}
          {addingProfessor&&<section className="panel" style={{marginBottom:20}}><div className="section-head"><div><h2>Add a professor</h2><p>This entry is private to your account. Verify details with the professor&apos;s official university page.</p></div></div><form onSubmit={event=>{event.preventDefault();const added=addCustomProfessor({name:professorName.trim(),institution:institution.trim(),country:professorCountry.trim()||"Unknown",topics:topics.split(",").map(topic=>topic.trim()).filter(Boolean),paper:paper.trim()||"Added manually by student",url:url.trim()});if(added){setProfessorName("");setInstitution("");setProfessorCountry("");setTopics("");setPaper("");setUrl("");setAddingProfessor(false);}}}><div className="form-grid"><label className="field"><span>Professor name *</span><input className="form-control" required maxLength={200} value={professorName} onChange={event=>setProfessorName(event.target.value)}/></label><label className="field"><span>University / institution *</span><input className="form-control" required maxLength={200} value={institution} onChange={event=>setInstitution(event.target.value)}/></label><label className="field"><span>Country</span><input className="form-control" maxLength={100} value={professorCountry} onChange={event=>setProfessorCountry(event.target.value)}/></label><label className="field"><span>Research topics * (comma-separated)</span><input className="form-control" required maxLength={1000} value={topics} onChange={event=>setTopics(event.target.value)}/></label><label className="field"><span>Research paper or reference</span><input className="form-control" maxLength={1000} value={paper} onChange={event=>setPaper(event.target.value)}/></label><label className="field"><span>Official profile URL (optional)</span><input className="form-control" type="url" maxLength={1000} value={url} onChange={event=>setUrl(event.target.value)}/></label></div><div className="inline-actions"><button className="btn btn-primary" type="submit"><Plus size={16}/> Save professor</button><button className="btn btn-light" type="button" onClick={()=>setAddingProfessor(false)}>Cancel</button></div></form></section>}
          <div className="section-label-row"><div><h2>{liveProfessors.length?"Researchers found via OpenAlex":"Suggested researcher examples"}</h2><p>{liveProfessors.length?"Live research metadata · supervision availability unknown":"Fictional profiles · use live search for real authors"}</p></div><span className="count-pill">{ranked.length} profiles</span></div>
          <div className="prof-grid">{ranked.map((pr,i)=><article className="prof-card" key={pr.id}><div className="prof-card-top"><div className={`face big face-${i%4}`}>{first(pr.name)}</div><div className="prof-fit"><span>TOPIC FIT*</span><strong>{pr.score}<small>/100</small></strong></div></div><h3>{pr.name}</h3><p className="prof-org">{pr.institution} <span>·</span> {pr.country}</p><div className="topic-tags">{pr.topics.slice(0,3).map(t=><span className="chip" key={t}>{t}</span>)}</div><div className="paper-info"><BookOpen size={15}/><span>{pr.paper}</span></div><div className="availability"><span className="status-dot"/> Accepting students: <strong>Unknown</strong></div><div className="prof-actions"><button className="btn btn-small btn-primary" onClick={()=>{addRecipient(pr);navigate("outreach")}}><Mail size={15}/> Draft email</button><button className="btn btn-small btn-light" onClick={()=>{navigate("tracker");addTracked("professor",pr.id,pr.name,pr.institution)}}><Plus size={15}/> Save</button></div><Link className="source-link" href={`/professors/${encodeURIComponent(pr.id)}`}>View professor details <ArrowRight size={13}/></Link>{pr.url&&<a className="source-link" href={safeURL(pr.url)} target="_blank" rel="noreferrer">OpenAlex profile <ExternalLink size={13}/></a>}</article>)}</div><div className="fineprint foot-space">* Topic fit uses keyword overlap in this prototype, not embeddings or verified program requirements. No source proves a professor is accepting students. Real OpenAlex records should be cross-checked with university pages.</div>
  </>;
}
