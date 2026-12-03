import { Navigate } from 'react-router-dom';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { businessApi } from '../api/endpoints';
import { Loading, ErrorMessage } from '../components/common/StateMessage';
import BusinessSetupForm from '../components/Dashboard/BusinessSetupForm';
import BusinessApproval from '../components/Dashboard/BusinessApproval';
import ContentManager from '../components/Dashboard/ContentManager';
import '../components/Dashboard/dashboard.css';

const TABS = [['profile','Business Profile'],['stories','Stories'],['strategies','Strategies'],['achievements','Achievements'],['products','Products'],['enquiries','Enquiries'],['videos','Videos']];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: business, loading, error, refetch } = useFetch(() => businessApi.getMine(), []);
  const [tab, setTab] = useState('stories');

  function onSaved() {
    // The API remains the source of truth: only a successful save invokes this callback.
    if (business?.id) {
      try { localStorage.setItem(`vartha_approval_seen_${user.id}_${business.id}`, 'PENDING'); } catch {}
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    refetch();
  }

  if (user.role !== 'BUSINESS_ADMIN') return <Navigate to="/account" replace />;
  if (loading) return <div className="page-shell container" style={{paddingTop:28}}><Loading english /></div>;
  const noProfileYet = error?.status === 404;
  const subtitle = business ? `${business.companyName}${business.industry ? ` · ${business.industry}` : ''}` : 'Set up your business profile and submit it for admin approval.';
  return <div lang="en" className="page-shell container dashboard business-dashboard" style={{paddingTop:28,paddingBottom:42}}>
    <header className="business-welcome"><p className="eyebrow">Signature · {'Business workspace'}</p><h1>Welcome, {user.name}</h1><p>{subtitle}</p></header>
    <header className="business-mobile-heading"><p className="eyebrow">Dashboard</p><h1 className="section-heading" style={{fontSize:'clamp(26px,3.2vw,38px)',marginBottom:6}}>Welcome, {user.name}</h1><p className="section-sub" style={{marginBottom:26}}>{subtitle}</p></header>
    {error && !noProfileYet ? <ErrorMessage english error={error} onRetry={refetch}/> : noProfileYet || !business ? <BusinessSetupForm onSaved={onSaved}/> : <>
      <BusinessApproval business={business} userId={user.id} onRefresh={refetch}/>
      {business.status !== 'PUBLISHED' ? <BusinessSetupForm key={business.id} business={business} onSaved={onSaved}/> : <>
        <div className="dashboard-tabs">{TABS.map(([id,en])=><button key={id} className={tab===id?'is-active':''} aria-pressed={tab===id} onClick={()=>setTab(id)}>{en}</button>)}</div>
        {tab === 'profile' ? <BusinessSetupForm business={business} onSaved={onSaved}/> : <ContentManager key={tab} type={tab}/>}
      </>}
    </>}
  </div>;
}
