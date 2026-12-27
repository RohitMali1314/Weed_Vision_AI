// Read-only RSS headlines, not article bodies. Fixed sources; no arbitrary URL fetching.
const LANG = {en:{hl:"en-IN",gl:"IN",ceid:"IN:en",q:"India (agriculture OR farming OR farmer OR crop OR agricultural OR \"mandi prices\")"},hi:{hl:"hi",gl:"IN",ceid:"IN:hi",q:"कृषि किसान खेती फसल"},mr:{hl:"mr",gl:"IN",ceid:"IN:mr",q:"शेती शेतकरी पीक कृषी महाराष्ट्र"}};
export function feedUrl(lang){
  const l=LANG[lang]||LANG.en;
  const u=new URL("https://news.google.com/rss/search");
  for(const [k,v] of Object.entries(l))u.searchParams.set(k,k==="q"?v+" when:7d":v);
  return u.toString();
}
function decode(text){
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g,"").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_,x)=>{
    if(x[0]==="#"){const n=x[1].toLowerCase()==="x"?parseInt(x.slice(2),16):Number(x.slice(1));return n>=0&&n<=0x10ffff?String.fromCodePoint(n):"";}
    return ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "})[x.toLowerCase()]||"";
  }).trim();
}
export function isAgriculturalTitle(title){
  return /\bagri\w*|\bfarm\w*|\bcrop\w*|\bsoil\b|\bseed\w*|\bmandi (?:price|rate|market)|\birrigation\b|\bfertil(?:iser|izer)\w*|\bsugarcane\b|\bwheat\b|\bcotton\b|\bsoybean\b|\bmaize\b|\bpaddy\b|\bkisan\b|\bICAR\b|\bAPMC\b|\bagronom\w*|\blivestock\b|कृषि|खेती|किसान|फसल|शेती|शेतकरी|पीक|पिक|कृषी|बाजारभाव|मंडी भाव|पेरणी|सिंचन|मृदा|खत|ऊस|कापूस|सोयाबीन|धान|गेहूं|गहू/i.test(title);
}
export function parseFeed(xml,now=Date.now()){
  if(typeof xml!=="string"||!/<(?:rss|rdf:RDF)\b/i.test(xml))throw new Error("Invalid RSS");
  const results=[],seen=new Set();
  for(const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
    const get=(name)=>decode(m[1].match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+name+">","i"))?.[1]||"");
    let title=get("title"),link=get("link"),source=get("source"),date=Date.parse(get("pubDate"));
    try {const u=new URL(link);if(u.protocol!=="https:"||u.username||u.password)continue;}catch{continue;}
    if(!title||!Number.isFinite(date)||date>now+86400000||date<now-8*86400000||seen.has(link))continue;
    if(source&&title.endsWith(" - "+source))title=title.slice(0,-source.length-3);
    if(!isAgriculturalTitle(title))continue;
    seen.add(link);results.push({title:title.slice(0,350),link,source:(source||"News feed").slice(0,100),publishedAt:new Date(date).toISOString()});
  }
  return results.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).slice(0,24);
}
export async function GET(request){
  const lang=new URL(request.url).searchParams.get("lang")||"en";
  if(!Object.hasOwn(LANG,lang))return Response.json({status:"invalid_language"},{status:400});
  try{
    const response=await fetch(feedUrl(lang),{signal:AbortSignal.timeout(9000),headers:{Accept:"application/rss+xml, application/xml, text/xml"}});
    if(!response.ok)throw new Error("Upstream error");
    const xml=await response.text();if(xml.length>2000000)throw new Error("Feed too large");
    const articles=parseFeed(xml);
    return Response.json({status:"ok",source:"Google News RSS",retrievedAt:new Date().toISOString(),articles},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=300"}});
  }catch{return Response.json({status:"unavailable"},{status:502,headers:{"Cache-Control":"no-store"}});}
}
