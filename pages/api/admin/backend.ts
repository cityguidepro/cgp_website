import type { NextApiRequest, NextApiResponse } from 'next';
const authorized=(req:NextApiRequest)=>req.cookies['cgp-admin-session']===process.env.ADMIN_SESSION_TOKEN;
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 if(!authorized(req))return res.status(401).json({message:'Unauthorized'});
 const base=process.env.ADMIN_API_URL||process.env.NEXT_PUBLIC_API_URL;
 const token=process.env.ADMIN_API_TOKEN;
 if(!base||!token)return res.status(500).json({message:'Admin API environment is not configured'});
 const action=req.method==='POST';
 const response=await fetch(`${base}/admin/${action?'action':'dashboard'}`,{method:action?'POST':'GET',headers:{'Content-Type':'application/json','X-Admin-Token':token},body:action?JSON.stringify(req.body):undefined});
 const data=await response.json();return res.status(response.status).json(data);
}
