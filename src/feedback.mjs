// No database, device metadata, AI, network, or stored-record access.
export const feedbackCategories=Object.freeze(['New feature','Improvement','Calendar and cycles','Individual Media','Community and celebrations','Accessibility','Bug report','Other']);
function field(value,max,required,singleLine=false){
 if(typeof value!=='string'||value.length>max||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(value)||(singleLine&&/[\r\n\t]/u.test(value)))throw new Error('Invalid feedback text.');
 const clean=value.trim();
 if(required&&!clean)throw new Error('Enter both your idea and the user need.');
 return clean;
}
export function feedbackDraft({category,title,need,detail}){
 if(!feedbackCategories.includes(category))throw new Error('Choose a feedback category.');
 return {title:'[User suggestion] '+field(title,100,true,true),body:['## Category',category,'','## User need',field(need,800,true),'','## Proposed functionality',field(detail,1200,false)||'Not specified','','Prepared via the Infinite Horizon application.'].join('\n')};
}
export function feedbackUrl(draft){
 const url=new URL('https://github.com/Masterleeaus/Titan-Calendar-System/issues/new');
 url.searchParams.set('title',draft.title);
 url.searchParams.set('body',draft.body);
 return url.href;
}
