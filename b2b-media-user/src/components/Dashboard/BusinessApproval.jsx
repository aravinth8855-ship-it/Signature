import React, { useEffect, useState } from 'react';

export default function BusinessApproval({ business, userId, onRefresh }) {
  const status = business.status;
  const key = `vartha_approval_seen_${userId}_${business.id}`;
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    try {
      const seen = localStorage.getItem(key);
      if (status === 'PUBLISHED' && seen !== 'PUBLISHED') setCelebrate(true);
      else if (status !== 'PUBLISHED') setCelebrate(false);
      localStorage.setItem(key, status);
    } catch {
      setCelebrate(status === 'PUBLISHED');
    }
  }, [key, status]);
  const approved = status === 'PUBLISHED';
  const rejected = status === 'REJECTED';
  const draft = status === 'DRAFT';
  const title = approved ? 'Approved' : rejected ? 'Changes required' : draft ? 'Draft' : 'Pending for approval';
  return <>
    {approved && celebrate && <section className="business-celebration" role="status">
      {Array.from({length:20},(_,i)=><i key={i} aria-hidden="true" className="business-celebration__spark" style={{'--x':`${(i*37)%100}%`,'--delay':`${(i%6)*.12}s`,'--spark':['#e8c87a','#c3a0f1','#fff'][i%3]}}/>)}
      <span className="business-celebration__mark" aria-hidden="true">✦</span><h2>Congratulations!</h2><p>Your business profile has been approved. You can now submit content.</p><button type="button" onClick={()=>setCelebrate(false)}>Continue to dashboard</button>
    </section>}
    <section className="business-approval" data-status={status} aria-live="polite"><span className="business-approval__icon" aria-hidden="true">{approved?'✓':rejected?'!':draft?'✎':'◷'}</span><div className="business-approval__body"><h2>{title}</h2><p>{business.reviewReason || (approved ? 'Your profile is approved. Content submission is available.' : 'Article submission is available after administrator approval.')}</p></div><button type="button" className="btn btn-outline" onClick={onRefresh}>Refresh status</button></section>
  </>;
}
