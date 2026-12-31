import { ArrowDown, ArrowUp, Plus, Trash } from "@phosphor-icons/react";
import type { Dispatch, SetStateAction } from "react";
import { getAccessibleColorPair } from "../../lib/accessibleColor";
import HomepageCmsControls from "./HomepageCmsControls";

type HomepageDraft = Record<string, any>;
type HomepageBlock = { id: number; title: string; kind: string; status: string };

type Props = {
  homepage: HomepageDraft;
  setHomepage: (value: any) => void;
  blocks: HomepageBlock[];
  setBlocks: Dispatch<SetStateAction<HomepageBlock[]>>;
  setNotice: (message: string) => void;
};

export default function HomepageBuilderAdmin({ homepage, setHomepage, blocks, setBlocks, setNotice }: Props) {
  const panelHead = (heading: string, sub: string, action?: () => void, label = "Add new") => (
    <div className="admin-panel-head">
      <div><h2>{heading}</h2><p>{sub}</p></div>
      {action && <button className="admin-secondary" onClick={action}><Plus size={15}/>{label}</button>}
    </div>
  );

  return <><HomepageCmsControls homepage={homepage} setHomepage={setHomepage} setNotice={setNotice}/><div className="admin-heading"><div><span className="admin-eyebrow">CONTENT COMPOSITION</span><h1>Homepage builder</h1><p>Edit homepage messaging and arrange content sections.</p></div><button className="admin-primary" onClick={()=>setNotice("Homepage draft saved in this browser preview only. It is not live.")}>Save draft</button></div><section className="admin-panel admin-hero-editor">
{panelHead("Homepage hero studio","Edit the live homepage hero message, image, stamp and premium colour palette")}
<div className="admin-form-grid">
<label>Hero title<input aria-label="Hero title" value={homepage.heroTitle} onChange={e=>setHomepage({...homepage,heroTitle:e.target.value})}/></label>
<label>Accent line<input aria-label="Hero accent line" value={homepage.heroAccent} onChange={e=>setHomepage({...homepage,heroAccent:e.target.value})}/></label>
<label>Top eyebrow<input aria-label="Hero eyebrow" value={homepage.heroKicker} onChange={e=>setHomepage({...homepage,heroKicker:e.target.value})}/></label>
<label>Season label<input aria-label="Hero season label" value={homepage.heroSeason} onChange={e=>setHomepage({...homepage,heroSeason:e.target.value})}/></label>
<label className="admin-field-wide">Description<textarea aria-label="Hero description" value={homepage.heroDescription} onChange={e=>setHomepage({...homepage,heroDescription:e.target.value})}/></label>
<label>Primary button label<input aria-label="Hero button label" value={homepage.heroCta} onChange={e=>setHomepage({...homepage,heroCta:e.target.value})}/></label>
<label>Hero image URL<input aria-label="Hero image URL" type="url" placeholder="https://… (optional)" value={homepage.heroImageUrl} onChange={e=>setHomepage({...homepage,heroImageUrl:e.target.value})}/><small>Use an approved public image URL. Leave blank to use the existing homepage hero asset.</small></label>
<label>Stamp heading<input aria-label="Hero stamp heading" value={homepage.heroStampTop} onChange={e=>setHomepage({...homepage,heroStampTop:e.target.value})}/></label>
<label>Stamp number / short text<input aria-label="Hero stamp number" value={homepage.heroStampNumber} onChange={e=>setHomepage({...homepage,heroStampNumber:e.target.value})}/></label>
<label>Stamp footer<input aria-label="Hero stamp footer" value={homepage.heroStampBottom} onChange={e=>setHomepage({...homepage,heroStampBottom:e.target.value})}/></label>
</div>
<div className="admin-hero-palette">
<div><span className="admin-eyebrow">PREMIUM HERO PALETTE</span><h3>Midnight plum & coral</h3><p>Replaces the previous green-tinted hero treatment with a warmer, more distinctive travel palette.</p></div>
<label>Overlay colour<input aria-label="Hero overlay colour" type="color" value={homepage.heroOverlayColor} onChange={e=>setHomepage({...homepage,heroOverlayColor:e.target.value})}/><small>{homepage.heroOverlayColor}</small></label>
<label>Accent colour<input aria-label="Hero accent colour" type="color" value={homepage.heroAccentColor} onChange={e=>setHomepage({...homepage,heroAccentColor:e.target.value})}/><small>{homepage.heroAccentColor}</small></label>
<label>Button colour<input aria-label="Hero button colour" type="color" value={homepage.heroButtonColor} onChange={e=>setHomepage({...homepage,heroButtonColor:e.target.value})}/><small>{homepage.heroButtonColor}</small></label>
<div className="admin-hero-swatches"><span style={{backgroundColor:homepage.heroOverlayColor}}/><span style={{backgroundColor:homepage.heroAccentColor}}/><span style={{backgroundColor:homepage.heroButtonColor}}/></div>
</div>
<div className="admin-hero-preview" style={{backgroundColor:homepage.heroOverlayColor}}>
<span style={{color:homepage.heroAccentColor}}>{homepage.heroKicker}</span><h2>{homepage.heroTitle} <em style={{color:homepage.heroAccentColor}}>{homepage.heroAccent}</em></h2><p>{homepage.heroDescription}</p><b style={getAccessibleColorPair(homepage.heroButtonColor)}>{homepage.heroCta}</b>
</div>
</section>
<section className="admin-panel admin-form-grid">{panelHead("World in Motion ticker","Control the country and package strip on the public homepage") }<label className="admin-check-label"><input type="checkbox" checked={homepage.tickerEnabled!==false} onChange={e=>setHomepage({...homepage,tickerEnabled:e.target.checked})}/>Show ticker on homepage</label><label>Ticker eyebrow<input aria-label="World in Motion title" value={homepage.tickerTitle??"THE WORLD, IN MOTION"} onChange={e=>setHomepage({...homepage,tickerTitle:e.target.value})}/></label><label>Ticker heading<input aria-label="World in Motion subtitle" value={homepage.tickerSubtitle??"Explore packages across countries"} onChange={e=>setHomepage({...homepage,tickerSubtitle:e.target.value})}/></label><label>Scroll duration (seconds)<input aria-label="Ticker scroll duration" type="number" min="35" max="240" value={homepage.tickerSpeed??90} onChange={e=>setHomepage({...homepage,tickerSpeed:Math.max(35,Math.min(240,Number(e.target.value)||90))})}/><small>Higher values move more slowly. Recommended: 90–120 seconds.</small></label></section><section className="admin-panel admin-form-grid">{panelHead("Homepage SEO & supporting content","General homepage metadata and secondary copy")}<label>Headline<input value={homepage.headline} onChange={e=>setHomepage({...homepage,headline:e.target.value})}/></label><label>Supporting text<textarea value={homepage.sub} onChange={e=>setHomepage({...homepage,sub:e.target.value})}/></label><label>Primary action<input value={homepage.cta} onChange={e=>setHomepage({...homepage,cta:e.target.value})}/></label><label>Default SEO title<input value={homepage.seo} onChange={e=>setHomepage({...homepage,seo:e.target.value})}/></label></section><section className="admin-panel">{panelHead("Page sections","Reorder, edit or remove homepage modules",()=>setBlocks(b=>[...b,{id:Date.now(),title:"New content section",kind:"Rich content",status:"Draft"}]),"Add section")}{blocks.map((b,i)=><div className="admin-builder-row" key={b.id}><span className="admin-drag">{String(i+1).padStart(2,"0")}</span><div><b>{b.title}</b><small>{b.kind} · {b.status}</small></div><button aria-label="Move section up" disabled={i===0} onClick={()=>setBlocks(b=>{const a=[...b];[a[i-1],a[i]]=[a[i],a[i-1]];return a})}><ArrowUp/></button><button aria-label="Move section down" disabled={i===blocks.length-1} onClick={()=>setBlocks(b=>{const a=[...b];[a[i+1],a[i]]=[a[i],a[i+1]];return a})}><ArrowDown/></button><button aria-label="Delete section" onClick={()=>setBlocks(b=>b.filter(x=>x.id!==b[i].id))}><Trash/></button></div>)}</section></>;
}
