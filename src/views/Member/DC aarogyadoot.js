// src/pages/DCDashboard.jsx
// Single file DC Dashboard - District Coordinator manages all TCs under them

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import MemberCard from './MemberCard';

// ===================== MOCK DATA =====================
const MOCK_DC = {
 id: 'DC001',
 name: 'Rajesh Kulkarni',
 designation: 'District Coordinator',
 district: 'Pune',
 state: 'Maharashtra',
 phone: '+91 99887 76655',
 email: 'rajesh.kulkarni@aarogya.gov.in',
 joinDate: '2022-03-10',
};

const MOCK_TCS = [
 {
  id: 'TC001', name: 'Priya Sharma', phone: '9876543210', taluka: 'Mulshi',
  totalAarogyadoots: 10, activeAarogyadoots: 9, inactiveAarogyadoots: 1,
  registrationsToday: 48, totalRegistrations: 4230, target: 80,
  targetAchievedADs: 4, status: 'active', lastActive: '2024-01-15T11:30:00',
  streak: 18, topPerformer: 'Anita Bhosale', weeklyAvg: 52,
  pendingTasks: 2, completedTasks: 15,
 },
 {
  id: 'TC002', name: 'Amit Desai', phone: '9876543211', taluka: 'Haveli',
  totalAarogyadoots: 12, activeAarogyadoots: 11, inactiveAarogyadoots: 1,
  registrationsToday: 67, totalRegistrations: 5890, target: 96,
  targetAchievedADs: 7, status: 'active', lastActive: '2024-01-15T10:45:00',
  streak: 25, topPerformer: 'Ravi Mane', weeklyAvg: 71,
  pendingTasks: 1, completedTasks: 22,
 },
 {
  id: 'TC003', name: 'Sneha Joshi', phone: '9876543212', taluka: 'Maval',
  totalAarogyadoots: 8, activeAarogyadoots: 8, inactiveAarogyadoots: 0,
  registrationsToday: 55, totalRegistrations: 3670, target: 64,
  targetAchievedADs: 6, status: 'active', lastActive: '2024-01-15T11:00:00',
  streak: 30, topPerformer: 'Sita Ghodke', weeklyAvg: 58,
  pendingTasks: 0, completedTasks: 18,
 },
 {
  id: 'TC004', name: 'Vikram Patil', phone: '9876543213', taluka: 'Junnar',
  totalAarogyadoots: 15, activeAarogyadoots: 12, inactiveAarogyadoots: 3,
  registrationsToday: 42, totalRegistrations: 6120, target: 120,
  targetAchievedADs: 3, status: 'active', lastActive: '2024-01-15T09:30:00',
  streak: 8, topPerformer: 'Prakash Bhise', weeklyAvg: 45,
  pendingTasks: 5, completedTasks: 10,
 },
 {
  id: 'TC005', name: 'Manisha Gaikwad', phone: '9876543214', taluka: 'Bhor',
  totalAarogyadoots: 9, activeAarogyadoots: 9, inactiveAarogyadoots: 0,
  registrationsToday: 61, totalRegistrations: 4510, target: 72,
  targetAchievedADs: 5, status: 'active', lastActive: '2024-01-15T11:15:00',
  streak: 22, topPerformer: 'Deepa Salve', weeklyAvg: 63,
  pendingTasks: 1, completedTasks: 19,
 },
 {
  id: 'TC006', name: 'Sanjay More', phone: '9876543215', taluka: 'Velhe',
  totalAarogyadoots: 7, activeAarogyadoots: 5, inactiveAarogyadoots: 2,
  registrationsToday: 18, totalRegistrations: 2340, target: 56,
  targetAchievedADs: 1, status: 'active', lastActive: '2024-01-15T08:45:00',
  streak: 3, topPerformer: 'Anil Shinde', weeklyAvg: 22,
  pendingTasks: 7, completedTasks: 5,
 },
 {
  id: 'TC007', name: 'Kavita Pawar', phone: '9876543216', taluka: 'Purandar',
  totalAarogyadoots: 11, activeAarogyadoots: 10, inactiveAarogyadoots: 1,
  registrationsToday: 72, totalRegistrations: 5230, target: 88,
  targetAchievedADs: 8, status: 'active', lastActive: '2024-01-15T11:20:00',
  streak: 28, topPerformer: 'Nilesh Dhere', weeklyAvg: 75,
  pendingTasks: 0, completedTasks: 24,
 },
 {
  id: 'TC008', name: 'Rahul Wagh', phone: '9876543217', taluka: 'Ambegaon',
  totalAarogyadoots: 10, activeAarogyadoots: 8, inactiveAarogyadoots: 2,
  registrationsToday: 35, totalRegistrations: 3890, target: 80,
  targetAchievedADs: 2, status: 'active', lastActive: '2024-01-15T10:00:00',
  streak: 10, topPerformer: 'Mangesh Raut', weeklyAvg: 38,
  pendingTasks: 3, completedTasks: 12,
 },
 {
  id: 'TC009', name: 'Deepali Shinde', phone: '9876543218', taluka: 'Khed',
  totalAarogyadoots: 13, activeAarogyadoots: 13, inactiveAarogyadoots: 0,
  registrationsToday: 85, totalRegistrations: 7120, target: 104,
  targetAchievedADs: 10, status: 'active', lastActive: '2024-01-15T11:35:00',
  streak: 35, topPerformer: 'Sunil Jagtap', weeklyAvg: 88,
  pendingTasks: 0, completedTasks: 28,
 },
 {
  id: 'TC010', name: 'Nitin Bhosale', phone: '9876543219', taluka: 'Shirur',
  totalAarogyadoots: 6, activeAarogyadoots: 4, inactiveAarogyadoots: 2,
  registrationsToday: 12, totalRegistrations: 1890, target: 48,
  targetAchievedADs: 1, status: 'inactive', lastActive: '2024-01-14T16:00:00',
  streak: 0, topPerformer: 'Sachin Kale', weeklyAvg: 15,
  pendingTasks: 8, completedTasks: 3,
 },
 {
  id: 'TC011', name: 'Asha Landge', phone: '9876543220', taluka: 'Daund',
  totalAarogyadoots: 11, activeAarogyadoots: 10, inactiveAarogyadoots: 1,
  registrationsToday: 58, totalRegistrations: 4780, target: 88,
  targetAchievedADs: 5, status: 'active', lastActive: '2024-01-15T10:50:00',
  streak: 14, topPerformer: 'Rekha Gawade', weeklyAvg: 55,
  pendingTasks: 2, completedTasks: 16,
 },
 {
  id: 'TC012', name: 'Suresh Thorat', phone: '9876543221', taluka: 'Indapur',
  totalAarogyadoots: 14, activeAarogyadoots: 12, inactiveAarogyadoots: 2,
  registrationsToday: 63, totalRegistrations: 5560, target: 112,
  targetAchievedADs: 6, status: 'active', lastActive: '2024-01-15T09:55:00',
  streak: 16, topPerformer: 'Vinod Kharat', weeklyAvg: 60,
  pendingTasks: 3, completedTasks: 14,
 },
 {
  id: 'TC013', name: 'Geeta Kamble', phone: '9876543222', taluka: 'Baramati',
  totalAarogyadoots: 16, activeAarogyadoots: 15, inactiveAarogyadoots: 1,
  registrationsToday: 92, totalRegistrations: 8340, target: 128,
  targetAchievedADs: 11, status: 'active', lastActive: '2024-01-15T11:40:00',
  streak: 40, topPerformer: 'Tushar Magar', weeklyAvg: 95,
  pendingTasks: 0, completedTasks: 30,
 },
];

const MOCK_ACTIVITIES = [
 { id: 1, tc: 'Geeta Kamble', taluka: 'Baramati', action: 'TC target achieved 92 registrations today', time: '2 min ago', type: 'achievement' },
 { id: 2, tc: 'Deepali Shinde', taluka: 'Khed', action: '10 aarogyadoots on target highest in district', time: '5 min ago', type: 'achievement' },
 { id: 3, tc: 'Kavita Pawar', taluka: 'Purandar', action: '72 registrations completed today', time: '10 min ago', type: 'registration' },
 { id: 4, tc: 'Nitin Bhosale', taluka: 'Shirur', action: 'TC went inactive only 12 registrations', time: '20 min ago', type: 'alert' },
 { id: 5, tc: 'Sanjay More', taluka: 'Velhe', action: '2 aarogyadoots inactive needs attention', time: '30 min ago', type: 'alert' },
 { id: 6, tc: 'Sneha Joshi', taluka: 'Maval', action: '30-day streak! All aarogyadoots active', time: '45 min ago', type: 'achievement' },
 { id: 7, tc: 'Amit Desai', taluka: 'Haveli', action: 'Submitted weekly report', time: '1 hour ago', type: 'report' },
 { id: 8, tc: 'Vikram Patil', taluka: 'Junnar', action: '3 aarogyadoots marked inactive', time: '1.5 hours ago', type: 'alert' },
 { id: 9, tc: 'Priya Sharma', taluka: 'Mulshi', action: 'New aarogyadoot onboarded Lata Gaikwad', time: '2 hours ago', type: 'registration' },
 { id: 10, tc: 'Manisha Gaikwad', taluka: 'Bhor', action: 'All tasks completed for the week', time: '2.5 hours ago', type: 'achievement' },
];

const MOCK_NOTIFICATIONS = [
 { id: 1, title: 'Nitin Bhosale (Shirur) inactive', desc: 'TC has only 12 registrations today, well below target', time: '20 min ago', type: 'alert', read: false },
 { id: 2, title: 'Geeta Kamble hit 92 registrations!', desc: 'Baramati taluka leading the district today', time: '5 min ago', type: 'achievement', read: false },
 { id: 3, title: 'Sanjay More needs support', desc: 'Velhe taluka 2 aarogyadoots went inactive, 7 pending tasks', time: '30 min ago', type: 'alert', read: false },
 { id: 4, title: 'Deepali Shinde 35-day streak!', desc: 'Khed taluka maintaining highest consistency', time: '1 hour ago', type: 'achievement', read: true },
 { id: 5, title: 'Weekly district report ready', desc: 'Download the comprehensive weekly performance report', time: '2 hours ago', type: 'info', read: true },
 { id: 6, title: 'Monthly review meeting', desc: 'Scheduled for Jan 20, 2024 at 10:00 AM', time: '3 hours ago', type: 'info', read: true },
];

// ===================== CONSTANTS =====================
const BAR_GRADIENTS = [
 'linear-gradient(180deg, #60a5fa, #3b82f6)', 'linear-gradient(180deg, #818cf8, #6366f1)',
 'linear-gradient(180deg, #38bdf8, #0ea5e9)', 'linear-gradient(180deg, #2dd4bf, #14b8a6)',
 'linear-gradient(180deg, #34d399, #10b981)', 'linear-gradient(180deg, #a3e635, #84cc16)',
 'linear-gradient(180deg, #fbbf24, #f59e0b)', 'linear-gradient(180deg, #fb923c, #f97316)',
 'linear-gradient(180deg, #f87171, #ef4444)', 'linear-gradient(180deg, #e879f9, #d946ef)',
 'linear-gradient(180deg, #f472b6, #ec4899)', 'linear-gradient(180deg, #a78bfa, #8b5cf6)',
 'linear-gradient(180deg, #22d3ee, #06b6d4)',
];

const SOLID_COLORS = ['#3b82f6','#6366f1','#0ea5e9','#14b8a6','#10b981','#84cc16','#f59e0b','#f97316','#ef4444','#d946ef','#ec4899','#8b5cf6','#06b6d4'];

// ===================== CSS =====================
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

.dcd{font-family:'Inter','Segoe UI',-apple-system,sans-serif;background:linear-gradient(135deg,#0c0a1a 0%,#1a1333 30%,#0f1729 60%,#0c0a1a 100%);min-height:100vh;color:#e2e8f0;display:flex;position:relative;overflow:hidden}
.dcd *{box-sizing:border-box;margin:0;padding:0}
.dcd ::-webkit-scrollbar{width:6px}
.dcd ::-webkit-scrollbar-track{background:rgba(15,15,30,0.5)}
.dcd ::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.2);border-radius:3px}

@keyframes dFloat{0%{transform:translate(0,0) scale(1)}100%{transform:translate(30px,-30px) scale(1.1)}}
@keyframes dFade{from{opacity:0}to{opacity:1}}
@keyframes dSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes dSlideL{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
@keyframes dSlideR{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes dPulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes dGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes dShimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes dSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes dGlow{0%,100%{box-shadow:0 0 8px rgba(139,92,246,0.3)}50%{box-shadow:0 0 24px rgba(139,92,246,0.6)}}
@keyframes dRipple{0%{transform:scale(0.8);opacity:0.6}100%{transform:scale(2.4);opacity:0}}

.dcd-orb{position:fixed;border-radius:50%;filter:blur(90px);opacity:0.1;pointer-events:none;z-index:0}
.dcd-orb1{top:5%;left:15%;width:350px;height:350px;background:#8b5cf6;animation:dFloat 11s ease-in-out infinite alternate}
.dcd-orb2{top:55%;left:65%;width:400px;height:400px;background:#6366f1;animation:dFloat 14s ease-in-out infinite alternate}
.dcd-orb3{top:75%;left:5%;width:280px;height:280px;background:#06b6d4;animation:dFloat 17s ease-in-out infinite alternate}
.dcd-orb4{top:20%;right:5%;width:200px;height:200px;background:#ec4899;animation:dFloat 12s ease-in-out infinite alternate}

.dcd-load{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;width:100%;gap:20px}
.dcd-spinner{width:52px;height:52px;border:4px solid rgba(139,92,246,0.2);border-top-color:#8b5cf6;border-radius:50%;animation:dSpin 0.8s linear infinite}

/* SIDEBAR */
.dcd-sb{width:290px;min-height:100vh;background:rgba(12,10,26,0.85);backdrop-filter:blur(24px);border-right:1px solid rgba(139,92,246,0.12);padding:24px 16px;display:flex;flex-direction:column;position:sticky;top:0;z-index:10;animation:dSlideL 0.6s ease}
.dcd-sb-logo{display:flex;align-items:center;gap:12px;padding:0 8px 24px;border-bottom:1px solid rgba(139,92,246,0.12);margin-bottom:24px}
.dcd-sb-icon{width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#8b5cf6,#6366f1);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#fff;box-shadow:0 4px 18px rgba(139,92,246,0.35)}
.dcd-sb-title{font-size:18px;font-weight:800;background:linear-gradient(135deg,#a78bfa,#818cf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.dcd-sb-sub{font-size:11px;color:#64748b;font-weight:500;letter-spacing:0.5px}

.dcd-pc{background:linear-gradient(135deg,rgba(139,92,246,0.1),rgba(99,102,241,0.08));border:1px solid rgba(139,92,246,0.2);border-radius:18px;padding:22px;margin-bottom:24px;position:relative;overflow:hidden}
.dcd-pc-glow{position:absolute;top:-50%;right:-50%;width:100%;height:100%;background:radial-gradient(circle,rgba(139,92,246,0.15),transparent);pointer-events:none}
.dcd-pc-av{width:60px;height:60px;border-radius:18px;background:linear-gradient(135deg,#8b5cf6,#6366f1);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;color:#fff;margin-bottom:14px;box-shadow:0 6px 20px rgba(139,92,246,0.35)}
.dcd-pc-name{font-size:17px;font-weight:800;color:#f1f5f9;margin-bottom:4px}
.dcd-pc-desg{font-size:12px;color:#a78bfa;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px}
.dcd-pc-loc{font-size:12px;color:#94a3b8;display:flex;align-items:center;gap:4px}
.dcd-pc-meta{display:flex;gap:8px;margin-top:16px}
.dcd-pc-mi{flex:1;background:rgba(15,15,30,0.5);border-radius:12px;padding:10px 6px;text-align:center;border:1px solid rgba(139,92,246,0.08)}
.dcd-pc-mv{font-size:17px;font-weight:800;color:#f1f5f9}
.dcd-pc-ml{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-top:2px}

.dcd-nl{font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1.5px;padding:0 12px;margin-bottom:8px}
.dcd-ni{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:12px;cursor:pointer;font-size:13px;font-weight:500;color:#94a3b8;border:1px solid transparent;transition:all 0.3s ease;margin-bottom:2px;user-select:none}
.dcd-ni:hover{background:rgba(139,92,246,0.06);color:#e2e8f0}
.dcd-ni-act{font-weight:600;color:#f1f5f9;background:linear-gradient(135deg,rgba(139,92,246,0.12),rgba(99,102,241,0.12));border-color:rgba(139,92,246,0.2)}
.dcd-badge{margin-left:auto;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px}
.dcd-sb-ft{margin-top:auto;padding:16px 8px;border-top:1px solid rgba(139,92,246,0.1);text-align:center}

/* MAIN */
.dcd-main{flex:1;padding:24px 32px;overflow-y:auto;position:relative;z-index:1;animation:dSlideR 0.6s ease}

.dcd-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;flex-wrap:wrap;gap:14px}
.dcd-hdr-t{font-size:28px;font-weight:900;color:#f1f5f9;letter-spacing:-0.5px}
.dcd-hdr-st{font-size:13px;color:#64748b;margin-top:4px;display:flex;align-items:center;gap:8px}
.dcd-live{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34d399;animation:dPulse 2s infinite}
.dcd-hdr-r{display:flex;align-items:center;gap:12px}
.dcd-dbtn{display:flex;align-items:center;gap:8px;background:rgba(26,19,51,0.8);border:1px solid rgba(139,92,246,0.15);border-radius:12px;padding:8px 16px;color:#e2e8f0;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.3s}
.dcd-dbtn:hover{border-color:rgba(139,92,246,0.35);background:rgba(139,92,246,0.06)}
.dcd-nbtn{width:42px;height:42px;border-radius:12px;background:rgba(26,19,51,0.8);border:1px solid rgba(139,92,246,0.15);display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:all 0.3s;font-size:18px}
.dcd-nbtn:hover{background:rgba(139,92,246,0.1);border-color:rgba(139,92,246,0.35)}
.dcd-ndot{position:absolute;top:8px;right:8px;width:9px;height:9px;border-radius:50%;background:#ef4444;border:2px solid #1a1333}
.dcd-av{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#8b5cf6,#6366f1);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;color:#fff;cursor:pointer;transition:all 0.3s}
.dcd-av:hover{transform:scale(1.05);box-shadow:0 4px 18px rgba(139,92,246,0.35)}

/* SUMMARY CARDS */
.dcd-sg{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:28px}
.dcd-sc{background:rgba(26,19,51,0.5);backdrop-filter:blur(10px);border-radius:18px;padding:20px;position:relative;overflow:hidden;cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1)}
.dcd-sc:hover{transform:translateY(-5px);box-shadow:0 14px 44px rgba(0,0,0,0.35)}
.dcd-sc-glow{position:absolute;top:-10px;right:-10px;width:100px;height:100px;opacity:0.15;pointer-events:none;border-radius:50%;filter:blur(25px)}
.dcd-sc-ico{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:14px}
.dcd-sc-val{font-size:30px;font-weight:900;color:#f1f5f9;line-height:1}
.dcd-sc-lbl{font-size:11px;color:#94a3b8;margin-top:6px;font-weight:500}
.dcd-sc-tr{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;padding:2px 8px;border-radius:99px;margin-top:8px}
.dcd-tr-up{color:#34d399;background:rgba(52,211,153,0.1)}
.dcd-tr-dn{color:#f87171;background:rgba(248,113,113,0.1)}

/* SECTION */
.dcd-sec{background:rgba(26,19,51,0.5);backdrop-filter:blur(10px);border:1px solid rgba(139,92,246,0.1);border-radius:22px;padding:28px;margin-bottom:28px;position:relative;overflow:hidden}
.dcd-sec-t{font-size:18px;font-weight:800;color:#f1f5f9;margin-bottom:4px;display:flex;align-items:center;gap:10px}
.dcd-sec-st{font-size:13px;color:#64748b;margin-bottom:24px}

/* HIERARCHY */
.dcd-hier{display:flex;flex-direction:column;align-items:center;padding:20px 0}
.dcd-dcn{background:linear-gradient(135deg,#8b5cf6,#6366f1);border-radius:18px;padding:18px 36px;text-align:center;position:relative;box-shadow:0 10px 40px rgba(139,92,246,0.35);cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);z-index:2}
.dcd-dcn:hover{transform:scale(1.05);box-shadow:0 14px 52px rgba(139,92,246,0.45)}
.dcd-dcn-l{font-size:11px;font-weight:700;color:rgba(255,255,255,0.75);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:4px}
.dcd-dcn-v{font-size:36px;font-weight:900;color:#fff}
.dcd-dcn-n{font-size:12px;color:rgba(255,255,255,0.65);margin-top:2px}
.dcd-dcn-sub{font-size:10px;color:rgba(255,255,255,0.5);margin-top:2px}
.dcd-conn{position:relative;width:100%;height:65px;margin-top:-1px}
.dcd-bars{display:flex;justify-content:center;align-items:flex-end;gap:10px;padding:0 10px;flex-wrap:wrap}
.dcd-bw{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:all 0.3s;position:relative}
.dcd-bw:hover{transform:translateY(-5px);z-index:10}
.dcd-bval{font-size:13px;font-weight:700;color:#f1f5f9;margin-bottom:5px}
.dcd-bar{width:44px;border-radius:8px 8px 4px 4px;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);position:relative;transform-origin:bottom}
.dcd-bw:hover .dcd-bar{transform:scaleY(1.06);box-shadow:0 0 22px rgba(139,92,246,0.3)}
.dcd-bshim{position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent);background-size:200% 100%;animation:dShimmer 1.5s infinite;border-radius:8px 8px 4px 4px;opacity:0;transition:opacity 0.3s}
.dcd-bw:hover .dcd-bshim{opacity:1}
.dcd-bstar{position:absolute;top:-4px;left:50%;transform:translateX(-50%);font-size:12px}
.dcd-blbl{font-size:9px;color:#94a3b8;margin-top:7px;text-align:center;max-width:55px;line-height:1.3;font-weight:500}
.dcd-btt{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:rgba(12,10,26,0.96);border:1px solid rgba(139,92,246,0.2);border-radius:12px;padding:12px 16px;white-space:nowrap;z-index:100;box-shadow:0 10px 40px rgba(0,0,0,0.5);margin-bottom:8px;animation:dSlideUp 0.2s}
.dcd-btt-n{font-weight:700;color:#f1f5f9;font-size:13px;margin-bottom:4px}
.dcd-btt-r{font-size:11px;color:#94a3b8;margin-bottom:2px}
.dcd-total{display:inline-flex;align-items:center;gap:10px;background:rgba(139,92,246,0.1);border:1px solid rgba(139,92,246,0.2);border-radius:99px;padding:10px 24px;margin-top:28px;font-size:14px;font-weight:600;color:#a78bfa}
.dcd-total b{font-weight:900;font-size:20px}

/* 2 COL */
.dcd-2col{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px}
/* 3 COL */
.dcd-3col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:28px}

/* DONUT */
.dcd-donut{display:flex;align-items:center;justify-content:center;gap:36px;padding:16px 0}
.dcd-dleg{display:flex;flex-direction:column;gap:8px}
.dcd-dli{display:flex;align-items:center;gap:10px;font-size:12px;color:#94a3b8}
.dcd-ddot{width:10px;height:10px;border-radius:3px;flex-shrink:0}

/* PROGRESS */
.dcd-pp{padding:14px;background:rgba(15,15,30,0.5);border-radius:14px;border:1px solid rgba(139,92,246,0.08)}
.dcd-pp-hd{display:flex;justify-content:space-between;margin-bottom:8px}
.dcd-pp-lb{font-size:12px;color:#94a3b8;font-weight:500}
.dcd-pp-pc{font-size:12px;font-weight:700}
.dcd-pbar{width:100%;height:8px;background:rgba(148,163,184,0.1);border-radius:99px;overflow:hidden}
.dcd-pbar-sm{width:80px;height:6px}
.dcd-pfill{height:100%;border-radius:99px;transition:width 2s cubic-bezier(0.4,0,0.2,1)}
.dcd-pp-ft{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:#64748b}

/* ACTIVITY */
.dcd-afeed-hd{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#34d399;font-weight:600}
.dcd-afeed-dot{width:6px;height:6px;border-radius:50%;background:#34d399;animation:dPulse 2s infinite}
.dcd-afeed-list{max-height:400px;overflow-y:auto}
.dcd-ai{display:flex;align-items:flex-start;gap:14px;padding:13px;border-radius:12px;transition:all 0.3s;cursor:pointer;border-bottom:1px solid rgba(139,92,246,0.05)}
.dcd-ai:hover{background:rgba(139,92,246,0.04)}
.dcd-aico{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.dcd-aico-reg{background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.2);color:#34d399}
.dcd-aico-hlt{background:rgba(96,165,250,0.1);border:1px solid rgba(96,165,250,0.2);color:#60a5fa}
.dcd-aico-alt{background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);color:#f87171}
.dcd-aico-ach{background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.2);color:#fbbf24}
.dcd-aico-rpt{background:rgba(139,92,246,0.1);border:1px solid rgba(139,92,246,0.2);color:#a78bfa}
.dcd-atxt{font-size:13px;color:#cbd5e1;line-height:1.5}
.dcd-atxt b{font-weight:600;color:#f1f5f9}
.dcd-atxt .hl{color:#a78bfa}
.dcd-atime{font-size:11px;color:#64748b;margin-top:2px}

/* TABLE */
.dcd-tbl-sec{background:rgba(26,19,51,0.5);backdrop-filter:blur(10px);border:1px solid rgba(139,92,246,0.1);border-radius:22px;padding:24px;margin-bottom:28px}
.dcd-tbl-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px}
.dcd-srch{display:flex;align-items:center;gap:8px;background:rgba(15,15,30,0.5);border:1px solid rgba(139,92,246,0.15);border-radius:12px;padding:9px 14px;width:300px;transition:border-color 0.3s}
.dcd-srch:focus-within{border-color:rgba(139,92,246,0.4)}
.dcd-srch input{background:transparent;border:none;outline:none;color:#e2e8f0;font-size:13px;width:100%;font-family:inherit}
.dcd-srch input::placeholder{color:#475569}
.dcd-fbtn{display:flex;align-items:center;gap:6px;background:rgba(15,15,30,0.5);border:1px solid rgba(139,92,246,0.15);border-radius:12px;padding:9px 14px;color:#94a3b8;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit}
.dcd-fbtn:hover{background:rgba(139,92,246,0.1);border-color:rgba(139,92,246,0.3);color:#a78bfa}

.dcd-tbl{width:100%;border-collapse:separate;border-spacing:0 4px}
.dcd-tbl th{text-align:left;padding:10px 12px;font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;border-bottom:1px solid rgba(139,92,246,0.08);white-space:nowrap}
.dcd-tbl th.sort{cursor:pointer;user-select:none}
.dcd-tbl th.sort:hover{color:#a78bfa}
.dcd-tbl td{padding:12px 12px;font-size:13px;color:#cbd5e1;border-bottom:1px solid rgba(139,92,246,0.04)}
.dcd-tbl tbody tr{transition:all 0.3s;cursor:pointer}
.dcd-tbl tbody tr:hover{background:rgba(139,92,246,0.04)}
.dcd-ucell{display:flex;align-items:center;gap:10px}
.dcd-uav{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#fff;flex-shrink:0}
.dcd-uname{font-weight:600;color:#f1f5f9;font-size:13px}
.dcd-umeta{font-size:11px;color:#64748b}
.dcd-rnum{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;font-weight:700;font-size:12px}
.dcd-pcell{display:flex;align-items:center;gap:8px}
.dcd-ptxt{font-size:11px;color:#94a3b8;font-weight:600}

.dcd-sbdg{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:11px;font-weight:600}
.dcd-sbdg-a{background:rgba(52,211,153,0.1);color:#34d399;border:1px solid rgba(52,211,153,0.2)}
.dcd-sbdg-i{background:rgba(248,113,113,0.1);color:#f87171;border:1px solid rgba(248,113,113,0.2)}
.dcd-sdot{width:6px;height:6px;border-radius:50%}
.dcd-sdot-a{background:#34d399;animation:dPulse 2s infinite}
.dcd-sdot-i{background:#f87171}

.dcd-abtn{width:32px;height:32px;border-radius:8px;background:rgba(139,92,246,0.06);border:1px solid rgba(139,92,246,0.1);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.3s;color:#94a3b8;font-size:14px;margin-right:4px}
.dcd-abtn:hover{background:rgba(139,92,246,0.15);border-color:rgba(139,92,246,0.3);color:#a78bfa}

/* QUICK STATS */
.dcd-qs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px}
.dcd-qsi{background:rgba(26,19,51,0.5);backdrop-filter:blur(10px);border-radius:16px;padding:18px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:all 0.4s}
.dcd-qsi:hover{transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
.dcd-qsi-ico{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:21px;flex-shrink:0}
.dcd-qsi-v{font-weight:800;color:#f1f5f9}
.dcd-qsi-l{font-size:11px;color:#94a3b8;font-weight:500;margin-top:2px}

/* MODAL */
.dcd-modal-bg{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:1000;animation:dFade 0.3s}
.dcd-modal{background:linear-gradient(135deg,#1a1333,#0c0a1a);border:1px solid rgba(139,92,246,0.15);border-radius:22px;padding:32px;width:580px;max-width:92vw;max-height:90vh;overflow-y:auto;animation:dSlideUp 0.4s cubic-bezier(0.4,0,0.2,1);position:relative}
.dcd-modal-x{position:absolute;top:16px;right:16px;width:34px;height:34px;border-radius:10px;background:rgba(139,92,246,0.1);border:none;color:#94a3b8;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.3s}
.dcd-modal-x:hover{background:rgba(248,113,113,0.2);color:#f87171}
.dcd-modal-av{width:76px;height:76px;border-radius:22px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:26px;color:#fff;margin:0 auto 16px;box-shadow:0 10px 36px rgba(0,0,0,0.35)}
.dcd-modal-nm{font-size:22px;font-weight:800;color:#f1f5f9;text-align:center}
.dcd-modal-id{font-size:13px;color:#64748b;margin-top:4px;text-align:center}
.dcd-modal-st{text-align:center;margin-top:8px}
.dcd-modal-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin:20px 0}
.dcd-modal-sc{background:rgba(15,15,30,0.5);border:1px solid rgba(139,92,246,0.08);border-radius:14px;padding:14px;text-align:center}
.dcd-modal-sv{font-size:20px;font-weight:800;color:#f1f5f9}
.dcd-modal-sl{font-size:10px;color:#64748b;margin-top:4px}
.dcd-modal-info{display:flex;align-items:center;gap:10px;padding:10px;background:rgba(15,15,30,0.3);border-radius:12px}
.dcd-modal-il{font-size:11px;color:#64748b}
.dcd-modal-iv{font-size:13px;font-weight:600;color:#e2e8f0}
.dcd-modal-acts{display:flex;gap:10px;margin-top:20px}
.dcd-mbtn{flex:1;padding:12px;border-radius:14px;font-weight:600;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit;text-align:center}
.dcd-mbtn-o{border:1px solid rgba(139,92,246,0.3);background:rgba(139,92,246,0.1);color:#a78bfa}
.dcd-mbtn-o:hover{background:rgba(139,92,246,0.2)}
.dcd-mbtn-p{border:none;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;box-shadow:0 4px 18px rgba(139,92,246,0.35)}
.dcd-mbtn-p:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(139,92,246,0.45)}

/* NOTIFICATIONS */
.dcd-notif-bk{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.45);z-index:999}
.dcd-notif{position:fixed;top:0;right:0;bottom:0;width:380px;background:rgba(12,10,26,0.96);backdrop-filter:blur(24px);border-left:1px solid rgba(139,92,246,0.12);z-index:1000;padding:24px;animation:dSlideR 0.3s;overflow-y:auto}
.dcd-notif-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
.dcd-notif-t{font-size:18px;font-weight:800;color:#f1f5f9}
.dcd-nc{padding:14px;border-radius:14px;background:rgba(26,19,51,0.5);border:1px solid rgba(139,92,246,0.08);margin-bottom:10px;cursor:pointer;transition:all 0.3s}
.dcd-nc:hover{background:rgba(26,19,51,0.8);border-color:rgba(139,92,246,0.15)}
.dcd-nc-ct{display:flex;align-items:flex-start;gap:12px}
.dcd-nc-t{font-size:13px;font-weight:600;color:#f1f5f9;margin-bottom:4px}
.dcd-nc-d{font-size:12px;color:#94a3b8;margin-bottom:4px}
.dcd-nc-tm{font-size:11px;color:#64748b}

.dcd-ft{text-align:center;padding:20px;color:#475569;font-size:12px;border-top:1px solid rgba(139,92,246,0.08)}
.dcd-ft .hl{color:#a78bfa}

/* Light theme aligned with TC dashboard */
.dcd--light{background:linear-gradient(135deg,#f8fafc 0%,#ffffff 50%,#f1f5f9 100%);color:#0f172a}
.dcd--light ::-webkit-scrollbar-track{background:rgba(226,232,240,0.65)}
.dcd--light ::-webkit-scrollbar-thumb{background:rgba(100,116,139,0.3)}
.dcd--light .dcd-orb{opacity:0.06}
.dcd--light .dcd-sb{background:#ffffff;border-right:1px solid #e2e8f0;backdrop-filter:none}
.dcd--light .dcd-sb-logo{border-bottom:1px solid #e2e8f0}
.dcd--light .dcd-sb-sub,.dcd--light .dcd-nl,.dcd--light .dcd-pc-loc,.dcd--light .dcd-pc-ml{color:#64748b}
.dcd--light .dcd-sb-title{background:linear-gradient(135deg,#06b6d4,#3b82f6);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.dcd--light .dcd-sb-icon,.dcd--light .dcd-pc-av,.dcd--light .dcd-av{background:linear-gradient(135deg,#06b6d4,#3b82f6);box-shadow:0 4px 18px rgba(6,182,212,0.25)}
.dcd--light .dcd-pc{background:linear-gradient(135deg,rgba(13,180,185,0.08),rgba(2,107,142,0.08));border:1px solid rgba(13,180,185,0.22)}
.dcd--light .dcd-pc-name,.dcd--light .dcd-pc-mv,.dcd--light .dcd-hdr-t,.dcd--light .dcd-sec-t,.dcd--light .dcd-sc-val,.dcd--light .dcd-uname,.dcd--light .dcd-modal-nm,.dcd--light .dcd-modal-sv,.dcd--light .dcd-notif-t{color:#0f172a}
.dcd--light .dcd-pc-desg,.dcd--light .dcd-total,.dcd--light .dcd-atxt .hl,.dcd--light .dcd-mbtn-o{color:#026b8e}
.dcd--light .dcd-pc-glow{background:radial-gradient(circle,rgba(13,180,185,0.15),transparent)}
.dcd--light .dcd-pc-mi{background:#ffffff;border:1px solid #dbeafe}
.dcd--light .dcd-pc-mv{color:#2563eb}
.dcd--light .dcd-pc-ml{color:#0057c3}
.dcd--light .dcd-ni{color:#475569}
.dcd--light .dcd-ni:hover{background:rgba(13,180,185,0.08);color:#0f172a}
.dcd--light .dcd-ni-act{color:#0f172a;background:linear-gradient(135deg,rgba(13,180,185,0.12),rgba(2,107,142,0.12));border-color:rgba(13,180,185,0.28)}
.dcd--light .dcd-badge{background:linear-gradient(135deg,#06b6d4,#3b82f6)}
.dcd--light .dcd-sb-ft{border-top:1px solid #e2e8f0}
.dcd--light .dcd-dbtn,.dcd--light .dcd-nbtn{background:#ffffff;border:1px solid #dbe3ee;color:#334155}
.dcd--light .dcd-dbtn:hover,.dcd--light .dcd-nbtn:hover{background:rgba(13,180,185,0.08);border-color:rgba(13,180,185,0.35)}
.dcd--light .dcd-ndot{border-color:#ffffff}
.dcd--light .dcd-sc,.dcd--light .dcd-sec,.dcd--light .dcd-tbl-sec,.dcd--light .dcd-qsi,.dcd--light .dcd-prof{background:linear-gradient(180deg,#f8fafb 0%,#ffffff 100%);border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.04);backdrop-filter:none}
.dcd--light .dcd-prof-head{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff}
.dcd--light .dcd-prof-sub{color:rgba(255,255,255,0.82)}
.dcd--light .dcd-prof-panel,.dcd--light .dcd-edit-sec{background:#ffffff;border:1px solid #e2e8f0;box-shadow:0 6px 18px rgba(15,23,42,0.04)}
.dcd--light .dcd-prof-av{background:linear-gradient(135deg,#06b6d4,#3b82f6);box-shadow:0 10px 28px rgba(6,182,212,0.2)}
.dcd--light .dcd-prof-role{background:rgba(8,145,178,0.08);color:#0369a1}
.dcd--light .dcd-prof-pill{background:#f8fafc;border:1px solid #e2e8f0;color:#334155}
.dcd--light .dcd-prof-label{color:#64748b}
.dcd--light .dcd-prof-item{border-bottom:1px solid #edf2f7}
.dcd--light .dcd-edit-field label{color:#475569}
.dcd--light .dcd-edit-field input{background:#ffffff;border:1px solid #dbe3ee;color:#0f172a}
.dcd--light .dcd-edit-field input::placeholder{color:#94a3b8}
.dcd--light .dcd-edit-help{color:#64748b}
.dcd--light .dcd-inline-note.info{background:rgba(8,145,178,0.08);border:1px solid rgba(8,145,178,0.2);color:#0369a1}
.dcd--light .dcd-btn-secondary{background:#ffffff;border:1px solid #dbe3ee;color:#334155}
.dcd--light .dcd-btn-secondary:hover{background:#f8fafc}
.dcd--light .dcd-btn-primary{background:linear-gradient(135deg,#8b5cf6,#6366f1);box-shadow:0 10px 24px rgba(99,102,241,0.22)}
.dcd--light .dcd-doc-btn{background:linear-gradient(135deg,#8b5cf6,#6366f1);box-shadow:0 10px 24px rgba(99,102,241,0.22)}
.dcd--light .dcd-qsi{border-color:rgba(13,180,185,0.16)!important}
.dcd--light .dcd-qsi:hover{box-shadow:0 12px 30px rgba(2,107,142,0.14)}
.dcd--light .dcd-qsi-ico{background:linear-gradient(135deg,rgba(13,180,185,0.12),rgba(59,130,246,0.12))!important;border:1px solid rgba(13,180,185,0.22)!important;color:#026b8e}
.dcd--light .dcd-qsi-v{color:#0f172a}
.dcd--light .dcd-ft .hl{color:#026b8e}
.dcd--light .dcd-sec-st,.dcd--light .dcd-sc-lbl,.dcd--light .dcd-atime,.dcd--light .dcd-umeta,.dcd--light .dcd-ptxt,.dcd--light .dcd-qsi-l,.dcd--light .dcd-modal-id,.dcd--light .dcd-modal-sl,.dcd--light .dcd-modal-il,.dcd--light .dcd-nc-d,.dcd--light .dcd-nc-tm,.dcd--light .dcd-logout-copy,.dcd--light .dcd-prof-item-l,.dcd--light .dcd-empty-copy{color:#64748b}
.dcd--light .dcd-atxt{color:#475569}
.dcd--light .dcd-atxt b,.dcd--light .dcd-prof-name,.dcd--light .dcd-prof-item-v,.dcd--light .dcd-edit-title,.dcd--light .dcd-logout-title{color:rgba(255,255,255,0.82)}
.dcd--light .dcd-ai{border-bottom:1px solid #edf2f7}
.dcd--light .dcd-ai:hover,.dcd--light .dcd-rank:hover{background:rgba(13,180,185,0.06)}
.dcd--light .dcd-pp{background:#ffffff;border:1px solid #e2e8f0}
.dcd--light .dcd-pbar,.dcd--light .dcd-rank-bar{background:#e2e8f0}
.dcd--light .dcd-total{background:rgba(13,180,185,0.12);border:1px solid rgba(13,180,185,0.28)}
.dcd--light .dcd-tbl th{color:#64748b;border-bottom:1px solid #e2e8f0}
.dcd--light .dcd-tbl td{color:#475569;border-bottom:1px solid #edf2f7}
.dcd--light .dcd-tbl tbody tr:hover{background:rgba(13,180,185,0.05)}
.dcd--light .dcd-tbl-adcount{color:#0f172a}
.dcd--light .dcd-srch,.dcd--light .dcd-fbtn{background:#ffffff;border:1px solid #dbe3ee;color:#475569}
.dcd--light .dcd-srch input{color:#0f172a}
.dcd--light .dcd-srch input::placeholder{color:#94a3b8}
.dcd--light .dcd-fbtn:hover{background:rgba(13,180,185,0.08);border-color:rgba(13,180,185,0.35);color:#026b8e}
.dcd--light .dcd-modal-bg{background:rgba(15,23,42,0.35)}
.dcd--light .dcd-modal{background:linear-gradient(180deg,#f8fafb,#ffffff);border:1px solid #e2e8f0}
.dcd--light .dcd-modal-x{background:#f1f5f9;color:#64748b}
.dcd--light .dcd-modal-x:hover{background:#fee2e2;color:#dc2626}
.dcd--light .dcd-modal-sc,.dcd--light .dcd-modal-info{background:#ffffff;border:1px solid #e2e8f0}
.dcd--light .dcd-modal-iv{color:#334155}
.dcd--light .dcd-notif{background:#ffffff;border-left:1px solid #e2e8f0;backdrop-filter:none}
.dcd--light .dcd-nc{background:#f8fafc;border:1px solid #e2e8f0}
.dcd--light .dcd-nc:hover{background:#f1f5f9;border-color:#dbe3ee}
.dcd--light .dcd-ft{color:#64748b;border-top:1px solid #e2e8f0}
.dcd--light .dcd-donut-num{fill:#0f172a}
.dcd--light .dcd-donut-sub{fill:#64748b}

.dcd-prof{background:linear-gradient(180deg,rgba(26,19,51,0.56) 0%,rgba(12,10,26,0.58) 100%);backdrop-filter:blur(10px);border:1px solid rgba(139,92,246,0.12);border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,0.24)}
.dcd-prof-head{padding:28px 30px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:16px}
.dcd-prof-title{font-size:30px;font-weight:900;letter-spacing:-0.03em}
.dcd-prof-sub{font-size:13px;color:rgba(255,255,255,0.78);margin-top:6px}
.dcd-prof-body{padding:28px}
.dcd-prof-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:20px}
.dcd-prof-panel{background:rgba(15,15,30,0.45);border:1px solid rgba(139,92,246,0.08);border-radius:20px;padding:22px}
.dcd-prof-hero{display:flex;align-items:flex-start;gap:18px}
.dcd-prof-av{width:78px;height:78px;border-radius:22px;background:linear-gradient(135deg,#8b5cf6,#6366f1);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900;color:#fff;box-shadow:0 10px 28px rgba(139,92,246,0.35)}
.dcd-prof-name{font-size:28px;font-weight:900;color:#f8fafc;line-height:1.1}
.dcd-prof-role{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(167,139,250,0.12);color:#c4b5fd;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-top:10px}
.dcd-prof-pills{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.dcd-prof-pill{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:rgba(15,15,30,0.62);border:1px solid rgba(139,92,246,0.12);color:#e2e8f0;font-size:12px;font-weight:600}
.dcd-prof-label{font-size:12px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:14px}
.dcd-prof-list{display:flex;flex-direction:column;gap:14px}
.dcd-prof-item{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid rgba(139,92,246,0.08)}
.dcd-prof-item:last-child{padding-bottom:0;border-bottom:none}
.dcd-prof-item-l{font-size:13px;font-weight:700;color:#94a3b8}
.dcd-prof-item-v{font-size:14px;font-weight:600;color:#f1f5f9;text-align:right}
.dcd-edit-wrap{display:flex;flex-direction:column;gap:22px}
.dcd-edit-sec{background:rgba(15,15,30,0.45);border:1px solid rgba(139,92,246,0.08);border-radius:20px;padding:24px}
.dcd-edit-title{font-size:20px;font-weight:800;color:#f8fafc;margin-bottom:18px}
.dcd-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.dcd-edit-field{display:flex;flex-direction:column;gap:8px}
.dcd-edit-field.full{grid-column:1/-1}
.dcd-edit-field label{font-size:13px;font-weight:700;color:#cbd5e1}
.dcd-edit-field input{width:100%;padding:14px 16px;border-radius:14px;border:1px solid rgba(139,92,246,0.16);background:rgba(12,10,26,0.7);font-size:14px;color:#f8fafc;outline:none;transition:border-color 0.2s, box-shadow 0.2s;font-family:inherit}
.dcd-edit-field input:focus{border-color:rgba(139,92,246,0.45);box-shadow:0 0 0 4px rgba(139,92,246,0.12)}
.dcd-edit-field input::placeholder{color:#64748b}
.dcd-edit-help{font-size:12px;color:#94a3b8}
.dcd-edit-actions{display:flex;justify-content:flex-end;gap:12px}
.dcd-btn{padding:12px 18px;border-radius:14px;font-size:14px;font-weight:700;border:none;cursor:pointer;transition:all 0.25s ease;font-family:inherit}
.dcd-btn-secondary{background:rgba(15,15,30,0.6);border:1px solid rgba(139,92,246,0.18);color:#e2e8f0}
.dcd-btn-secondary:hover{background:rgba(139,92,246,0.1)}
.dcd-btn-primary{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;box-shadow:0 10px 24px rgba(139,92,246,0.24)}
.dcd-btn-primary:hover{transform:translateY(-1px)}
.dcd-inline-note{margin-bottom:18px;padding:13px 16px;border-radius:14px;font-size:13px;font-weight:600}
.dcd-inline-note.success{background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.2);color:#86efac}
.dcd-inline-note.info{background:rgba(139,92,246,0.1);border:1px solid rgba(139,92,246,0.18);color:#ddd6fe}
.dcd-docs{display:flex;flex-wrap:wrap;gap:14px}
.dcd-doc-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 18px;border-radius:16px;border:none;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.25s ease;box-shadow:0 10px 24px rgba(139,92,246,0.24)}
.dcd-doc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(139,92,246,0.3)}
.dcd-empty-copy{font-size:14px;color:#94a3b8;line-height:1.7}
.dcd-prof-body .visiting-card-container{min-height:auto;padding:20px 0 8px;background:transparent}
.dcd-prof-body .visiting-card-wrapper{max-width:450px;margin:0 auto;display:flex;flex-direction:column;align-items:center}
.dcd-prof-body .visiting-card{width:450px;max-width:100%;aspect-ratio:1.8 / 1}
.dcd-prof-body .card-left-accent{background:linear-gradient(180deg,#8b5cf6,#6366f1)}
.dcd-prof-body .card-right-details{padding:16px 16px 12px 16px}
.dcd-prof-body .card-header-section{margin-bottom:8px}
.dcd-prof-body .company-header{gap:6px;margin-bottom:4px}
.dcd-prof-body .company-logo{width:24px;height:24px}
.dcd-prof-body .company-name{font-size:0.72rem;letter-spacing:1px;line-height:1;color:#8b5cf6}
.dcd-prof-body .card-member-name{font-size:0.98rem;line-height:1.15;margin-bottom:2px}
.dcd-prof-body .card-member-id-visiting{font-size:0.72rem;line-height:1.1;color:#6366f1}
.dcd-prof-body .card-details-grid{gap:5px;margin-bottom:6px}
.dcd-prof-body .card-detail-row{gap:7px;font-size:0.7rem;line-height:1.32}
.dcd-prof-body .card-detail-label{min-width:18px;display:inline-flex;justify-content:center;color:#8b5cf6}
.dcd-prof-body .card-detail-value{font-size:0.7rem;line-height:1.32}
.dcd-prof-body .card-footer-section{padding-top:6px;font-size:0.6rem}
.dcd-prof-body .card-organization{color:#8b5cf6}
.dcd-prof-body .card-status-badge{padding:6px 14px}
.dcd-prof-body .card-upload-section{margin-bottom:12px;padding-top:12px}
.dcd-prof-body .file-input-wrapper{display:flex;justify-content:center;width:100%}
.dcd-prof-body .card-download-section{margin-top:10px;gap:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:360px;width:100%}
.dcd-prof-body .btn-upload-picture,.dcd-prof-body .btn-download-visiting,.dcd-prof-body .btn-print-visiting{padding:11px 18px;font-size:0.92rem;border-radius:12px;justify-content:center;min-width:0}
.dcd-prof-body .btn-upload-picture{min-width:148px;background:linear-gradient(135deg,#8b5cf6,#6366f1);box-shadow:0 10px 24px rgba(139,92,246,0.24)}
.dcd-prof-body .btn-download-visiting{background:linear-gradient(135deg,#8b5cf6,#6366f1);box-shadow:0 10px 24px rgba(139,92,246,0.24)}
.dcd-prof-body .btn-print-visiting{grid-column:1 / -1;max-width:160px;justify-self:center;border-color:rgba(139,92,246,0.4);color:#7c3aed}
.dcd-prof-body .btn-print-visiting:hover{border-color:#8b5cf6;color:#6366f1;background:#f6f1ff}
.dcd-logout-modal{width:460px;max-width:92vw;padding:0;overflow:hidden;border-radius:24px}
.dcd-logout-top{padding:26px 28px 20px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;position:relative;padding-right:104px}
.dcd-logout-chip{display:inline-flex;align-items:center;justify-content:center;width:66px;height:66px;padding:16px;border-radius:20px;background:rgba(255,255,255,0.16);backdrop-filter:blur(10px);font-size:34px;line-height:1;box-shadow:0 10px 24px rgba(0,0,0,0.12);position:absolute;top:34px;right:28px}
.dcd-logout-title{font-size:24px;font-weight:900;letter-spacing:-0.03em}
.dcd-logout-sub{font-size:13px;color:rgba(255,255,255,0.82);margin-top:6px;line-height:1.5}
.dcd-logout-body{padding:22px 28px 28px;background:linear-gradient(180deg,#f8f7ff,#ffffff)}
.dcd-logout-copy{font-size:14px;line-height:1.7;color:#475569;margin-bottom:22px}
.dcd-logout-actions{display:flex;justify-content:flex-end;gap:12px}
.dcd-btn-ghost{background:#fff;border:1px solid #ddd6fe;color:#4c1d95}
.dcd-btn-ghost:hover{background:#f8f7ff}
.dcd-btn-danger{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;box-shadow:0 12px 28px rgba(139,92,246,0.26)}
.dcd-btn-danger:hover{transform:translateY(-1px);box-shadow:0 16px 34px rgba(139,92,246,0.32)}

/* TALUKA RANK CARD */
.dcd-rank{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;transition:all 0.3s;cursor:pointer;border:1px solid rgba(139,92,246,0.06)}
.dcd-rank:hover{background:rgba(139,92,246,0.05);border-color:rgba(139,92,246,0.15)}
.dcd-rank-pos{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px}
.dcd-rank-bar{flex:1;height:8px;background:rgba(148,163,184,0.1);border-radius:99px;overflow:hidden}
.dcd-rank-fill{height:100%;border-radius:99px;transition:width 1.5s ease}
.dcd-actcell{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;min-width:116px}

@media(max-width:1400px){.dcd-sg{grid-template-columns:repeat(3,1fr)}.dcd-qs{grid-template-columns:repeat(2,1fr)}}
@media(max-width:1100px){.dcd-2col{grid-template-columns:1fr}.dcd-3col{grid-template-columns:1fr}.dcd-sg{grid-template-columns:repeat(2,1fr)}.dcd-sb{width:250px}}
@media(max-width:768px){.dcd{flex-direction:column}.dcd-sb{width:100%;min-height:auto;position:relative}.dcd-main{padding:16px}.dcd-sg{grid-template-columns:1fr}.dcd-qs{grid-template-columns:1fr}.dcd-tbl-hd{flex-direction:column;align-items:stretch}.dcd-srch{width:100%}.dcd-hdr{flex-direction:column;align-items:flex-start}.dcd-notif{width:100%}.dcd-modal-grid{grid-template-columns:1fr 1fr}.dcd-prof-head{padding:22px;align-items:flex-start;flex-direction:column}.dcd-prof-body{padding:20px}.dcd-prof-grid,.dcd-edit-grid{grid-template-columns:1fr}.dcd-edit-actions,.dcd-logout-actions{flex-direction:column}.dcd-btn{width:100%}.dcd-prof-body .visiting-card-container{padding:16px 6px 12px}.dcd-prof-body .visiting-card{width:100%}.dcd-prof-body .card-download-section{grid-template-columns:1fr;max-width:100%}.dcd-prof-body .btn-upload-picture,.dcd-prof-body .btn-download-visiting,.dcd-prof-body .btn-print-visiting{width:100%;justify-content:center;max-width:none}.dcd-logout-body,.dcd-logout-top{padding-left:20px;padding-right:20px}}
`;

// ===================== HELPERS =====================
const safeNum = (value) => {
 const n = Number(value);
 return Number.isFinite(n) ? n : 0;
};
const AnimNum = ({ value, dur = 1000 }) => {
 const [d, setD] = useState(0);
 useEffect(() => {
  let s = 0; const inc = value / (dur / 16);
  const t = setInterval(() => { s += inc; if (s >= value) { setD(value); clearInterval(t); } else setD(Math.floor(s)); }, 16);
  return () => clearInterval(t);
 }, [value, dur]);
 return <>{d}</>;
};

const SVGConn = ({ count }) => {
 const tw = count * 56, cx = tw / 2;
 return (
  <svg width="100%" height="65" viewBox={`0 0 ${tw} 65`} style={{ overflow: 'visible' }}>
   {Array.from({ length: count }).map((_, i) => {
    const x = i * 56 + 28;
    return (<g key={i}>
     <line x1={cx} y1="0" x2={x} y2="58" stroke={SOLID_COLORS[i % 13]} strokeWidth="2" strokeDasharray="5,4" opacity="0.45">
      <animate attributeName="stroke-dashoffset" from="9" to="0" dur="1.2s" repeatCount="indefinite" />
     </line>
     <circle cx={x} cy="58" r="4" fill={SOLID_COLORS[i % 13]} opacity="0.75">
      <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
     </circle>
    </g>);
   })}
   <circle cx={cx} cy="0" r="6" fill="#8b5cf6" />
  </svg>
 );
};

const Donut = ({ data = [], size = 180 }) => {
 const total = data.reduce((s, d) => s + safeNum(d.value), 0), r = size / 2 - 15, c = 2 * Math.PI * r;
 let acc = 0;
 return (
  <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
   {data.map((item, i) => {
    const p = item.value / total, da = `${c * p} ${c * (1 - p)}`, doff = -c * acc; acc += p;
    return <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={item.color} strokeWidth="18" strokeDasharray={da} strokeDashoffset={doff} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:'all 1s', cursor:'pointer' }} opacity="0.85"><animate attributeName="opacity" from="0" to="0.85" dur="1s" fill="freeze" /></circle>;
   })}
   <text className="dcd-donut-num" x={size/2} y={size/2-10} textAnchor="middle" fill="#0f172a" fontSize="26" fontWeight="900">{total}</text>
   <text className="dcd-donut-sub" x={size/2} y={size/2+12} textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="500">Total Today</text>
  </svg>
 );
};

const ini = n => n ? n.split(' ').map(w => w[0]).join('') : '';
const aIcon = t => ({ registration:'', health:'', alert:'', achievement:'', report:'', info:'' }[t] || '');
const aClass = t => ({ registration:'reg', health:'hlt', alert:'alt', achievement:'ach', report:'rpt', info:'hlt' }[t] || 'reg');
const PROFILE_NAV_ITEMS = ['view-profile', 'edit-profile', 'card', 'docs'];

const getStoredUserInfo = () => {
 try {
  return JSON.parse(localStorage.getItem('userInfo') || '{}');
 } catch {
  return {};
 }
};

const getProfileNameParts = (profile = {}) => {
 const stored = String(profile.name || '').trim();
 const sourceName = stored || `${profile.firstName || ''} ${profile.middleName || ''} ${profile.lastName || ''}`.trim();
 const parts = sourceName.split(/\s+/).filter(Boolean);
 return {
  firstName: profile.firstName || parts[0] || '',
  middleName: profile.middleName || (parts.length > 2 ? parts.slice(1, -1).join(' ') : ''),
  lastName: profile.lastName || (parts.length > 1 ? parts[parts.length - 1] : ''),
 };
};

const buildDCProfile = (dcProfile, storedExtraDetails = {}, fallbackId = '') => {
 const merged = { ...storedExtraDetails, ...dcProfile };
 const nameParts = getProfileNameParts(merged);
 const fullName = [nameParts.firstName, nameParts.middleName, nameParts.lastName].filter(Boolean).join(' ').trim();

 return {
  ...merged,
  ...nameParts,
  name: fullName || merged.name || 'District Coordinator',
  id: merged.id || merged.aarogyadootIdNumber || fallbackId,
  mobileNumber: merged.mobileNumber || merged.phone || '',
  phone: merged.phone || merged.mobileNumber || '',
  status: merged.status || 'Active',
  designation: merged.designation || 'District Coordinator',
  addressLine1: merged.addressLine1 || '',
  addressLine2: merged.addressLine2 || '',
  district: merged.district || '',
  city: merged.city || merged.district || '',
  state: merged.state || '',
  pinCode: merged.pinCode || '',
  email: merged.email || '',
  aarogyadootIdNumber: merged.aarogyadootIdNumber || fallbackId || merged.id || '',
  added_at: merged.added_at || merged.createdAt || merged.created_at || '',
 };
};

// ===================== MAIN COMPONENT =====================
const DCDashboard = () => {
 const [loading, setLoading] = useState(true);
 const [dc, setDc] = useState(null);
 const [tcs, setTcs] = useState([]);
 const [acts, setActs] = useState([]);
 const [notifs, setNotifs] = useState([]);
 const [directUsers, setDirectUsers] = useState([]);
 const [activeNav, setActiveNav] = useState('dashboard');
 const [selTC, setSelTC] = useState(null);
 const [showNotif, setShowNotif] = useState(false);
 const [hovBar, setHovBar] = useState(null);
 const [search, setSearch] = useState('');
 const [sortBy, setSortBy] = useState('registrationsToday');
 const [sortDir, setSortDir] = useState('desc');
 const [filterSt, setFilterSt] = useState('all');
 const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
 const [profileData, setProfileData] = useState(() => buildDCProfile({}, getStoredUserInfo().extraDetails || {}));
 const [profileDraft, setProfileDraft] = useState(() => buildDCProfile({}, getStoredUserInfo().extraDetails || {}));
 const [profileMessage, setProfileMessage] = useState('');
 const [loadingAddress, setLoadingAddress] = useState(false);

 const handleLogout = () => {
  setShowLogoutConfirm(true);
 };

 const confirmLogout = () => {
  try {
   localStorage.removeItem('userInfo');
   localStorage.removeItem('authToken');
   sessionStorage.clear();
  } catch (e) {}
  window.location.replace('/login');
 };
 const handleBackToMember = () => {
  if (activeNav !== 'dashboard') {
   setActiveNav('dashboard');
   setProfileMessage('');
   return;
  }
  window.location.assign('/member-dashboard');
 };

 useEffect(() => {
  const load = async () => {
   try {
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/API/';
    const userInfo = getStoredUserInfo();
    const dcMemberId = userInfo?.extraDetails?.member_id;

    if (dcMemberId) {
     const dashRes = await axios.post(`${API_BASE}get-dc-dashboard.php`, {
      member_id: dcMemberId,
     });

     console.log(' DC dashboard API response:', dashRes.data);

     if (dashRes.data?.status === 'success') {
      const incomingDc = dashRes.data.dc || MOCK_DC;
      setDc(incomingDc);
      setTcs(dashRes.data.tcs || []);
      setActs(dashRes.data.activities || []);
      setNotifs(dashRes.data.notifications || []);
      setDirectUsers(Array.isArray(dashRes.data.directUsers) ? dashRes.data.directUsers : []);
      const mergedProfile = buildDCProfile(incomingDc, userInfo?.extraDetails || {}, incomingDc?.id);
      setProfileData(mergedProfile);
      setProfileDraft(mergedProfile);
      return;
     }
    }

    await new Promise(r => setTimeout(r, 300));
    setDc(MOCK_DC);
    setTcs(MOCK_TCS);
    setActs(MOCK_ACTIVITIES);
    setNotifs(MOCK_NOTIFICATIONS);
    setDirectUsers([]);
    const fallbackUserInfo = getStoredUserInfo();
    const mergedProfile = buildDCProfile(MOCK_DC, fallbackUserInfo?.extraDetails || {}, MOCK_DC.id);
    setProfileData(mergedProfile);
    setProfileDraft(mergedProfile);
   } catch (err) { console.error(err); }
   finally { setLoading(false); }
  };
  load();
 }, []);

 const stats = useMemo(() => {
  if (!tcs.length) return { totalReg:0, totalADs:0, activeADs:0, inactiveADs:0, activeTCs:0, inactiveTCs:0, avgReg:0, maxReg:0, targetDone:0, totalTarget:0, top:null, attention:[], totalAllReg:0, adTargetDone:0 };
  const totalReg = tcs.reduce((s,t) => s + safeNum(t.registrationsToday), 0);
  const totalADs = tcs.reduce((s,t) => s + safeNum(t.totalAarogyadoots), 0);
  const activeADs = tcs.reduce((s,t) => s + safeNum(t.activeAarogyadoots), 0);
  const inactiveADs = tcs.reduce((s,t) => s + safeNum(t.inactiveAarogyadoots), 0);
  const activeTCs = tcs.filter(t => String(t.status || '').toLowerCase() === 'active').length;
  const inactiveTCs = tcs.length - activeTCs;
  const maxReg = Math.max(0, ...tcs.map(t => safeNum(t.registrationsToday)));
  const top = tcs.reduce((m,t) => safeNum(t.registrationsToday) > safeNum(m.registrationsToday) ? t : m, tcs[0]);
  const attention = tcs.filter(t => safeNum(t.target) > 0 && safeNum(t.registrationsToday) < safeNum(t.target) * 0.3);
  const totalTarget = tcs.reduce((s,t) => s + safeNum(t.target), 0);
  const totalAllReg = tcs.reduce((s,t) => s + safeNum(t.totalRegistrations), 0);
  const adTargetDone = tcs.reduce((s,t) => s + safeNum(t.targetAchievedADs), 0);
  return { totalReg, totalADs, activeADs, inactiveADs, activeTCs, inactiveTCs, avgReg: (totalReg/tcs.length).toFixed(1), maxReg, targetDone: tcs.filter(t => safeNum(t.target) > 0 && (safeNum(t.registrationsToday) / safeNum(t.target)) * 100 >= 80).length, totalTarget, top, attention, totalAllReg, adTargetDone };
 }, [tcs]);

 const filtered = useMemo(() => {
  return tcs.filter(t => {
   const q = search.toLowerCase();
   const ms = String(t.name || '').toLowerCase().includes(q) || String(t.taluka || '').toLowerCase().includes(q);
   const mf = filterSt === 'all' || String(t.status || '').toLowerCase() === filterSt;
   return ms && mf;
  }).sort((a,b) => (sortDir === 'asc' ? 1 : -1) * (a[sortBy] - b[sortBy]));
 }, [tcs, search, sortBy, sortDir, filterSt]);

 const donutData = tcs.map((t,i) => ({ label: t.taluka || 'Taluka', value: safeNum(t.registrationsToday), color: SOLID_COLORS[i%13] }));
 const unread = Array.isArray(notifs) ? notifs.filter(n => !n.read).length : 0;
 const now = new Date();
 const dateStr = now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
 const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
 const overallProg = stats.totalTarget ? Math.round((stats.totalReg / stats.totalTarget) * 100) : 0;

 const handleSort = f => { if (sortBy === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(f); setSortDir('desc'); } };
 const getJoinedDate = () => {
  const dateField = profileData.added_at || profileData.createdAt || profileData.created_at;
  if (!dateField) return 'N/A';
  const dt = new Date(dateField);
  if (Number.isNaN(dt.getTime())) return 'N/A';
  return dt.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
 };

 const openProfileSection = (section) => {
  setActiveNav(section);
  if (section === 'edit-profile') setProfileDraft(profileData);
  setProfileMessage('');
 };

 const handleProfileDraftChange = (event) => {
  const { name, value } = event.target;
  setProfileDraft((prev) => ({ ...prev, [name]: value }));
 };

 useEffect(() => {
  if (activeNav !== 'edit-profile') return;

  const pin = String(profileDraft.pinCode || '').trim();
  if (!/^\d{6}$/.test(pin)) return;

  let cancelled = false;
  const timer = setTimeout(async () => {
   try {
    setLoadingAddress(true);
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await response.json();
    if (cancelled) return;

    const addressDetails = data?.[0]?.PostOffice?.[0];
    if (!addressDetails) return;

    setProfileDraft((prev) => ({
     ...prev,
     district: addressDetails.District || prev.district || '',
     city: addressDetails.District || prev.city || '',
     state: addressDetails.State || prev.state || '',
    }));
   } catch (error) {
    if (!cancelled) console.error('Error fetching pincode details:', error);
   } finally {
    if (!cancelled) setLoadingAddress(false);
   }
  }, 300);

  return () => {
   cancelled = true;
   clearTimeout(timer);
  };
 }, [activeNav, profileDraft.pinCode]);

 const handleSaveProfile = () => {
  const name = [profileDraft.firstName, profileDraft.middleName, profileDraft.lastName].filter(Boolean).join(' ').trim();
  const savedProfile = {
   ...profileDraft,
   name,
   phone: profileDraft.mobileNumber || profileDraft.phone || '',
  };

  const userInfo = getStoredUserInfo();
  const updatedUserInfo = {
   ...userInfo,
   extraDetails: {
    ...(userInfo.extraDetails || {}),
    ...savedProfile,
   },
  };

  localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
  setProfileData(savedProfile);
  setProfileDraft(savedProfile);
  setDc((prev) => ({
   ...(prev || {}),
   name: savedProfile.name || prev?.name,
   phone: savedProfile.mobileNumber || prev?.phone,
   email: savedProfile.email || prev?.email,
   district: savedProfile.district || prev?.district,
   state: savedProfile.state || prev?.state,
   designation: savedProfile.designation || prev?.designation,
   id: savedProfile.aarogyadootIdNumber || prev?.id,
  }));
  setProfileMessage('Profile updated successfully in the DC dashboard.');
  setActiveNav('view-profile');
 };

 // Taluka rankings
 const rankings = useMemo(() => {
  return [...tcs].sort((a,b) => safeNum(b.registrationsToday) - safeNum(a.registrationsToday));
 }, [tcs]);
 const calcProgress = (value, target) => {
  const safeTarget = safeNum(target);
  if (safeTarget <= 0) return 0;
  return Math.round((safeNum(value) / safeTarget) * 100);
 };

 const renderProfileContent = () => {
  const panelTitle = {
   'view-profile': 'View Profile',
   'edit-profile': 'Edit Profile',
   card: 'Download Card',
   docs: 'Documents',
  }[activeNav] || 'Profile';

  return (
   <div className="dcd-prof" style={{ animation:'dSlideUp 0.45s ease both' }}>
    <div className="dcd-prof-head">
     <div>
      <div className="dcd-prof-title">{panelTitle}</div>
      {/* <div className="dcd-prof-sub">District Coordinator profile tools now stay inside the DC dashboard experience.</div> */}
     </div>
     <button className="dcd-btn dcd-btn-secondary" onClick={() => setActiveNav('dashboard')}>Back to Dashboard</button>
    </div>

    <div className="dcd-prof-body">
     {profileMessage && <div className="dcd-inline-note success">{profileMessage}</div>}

     {activeNav === 'view-profile' && (
      <div className="dcd-prof-grid">
       <div className="dcd-prof-panel">
        <div className="dcd-prof-hero">
         <div className="dcd-prof-av">{ini(profileData.name)}</div>
         <div>
          <div className="dcd-prof-name">{profileData.name}</div>
          <div className="dcd-prof-role">{profileData.designation || 'District Coordinator'}</div>
          <div className="dcd-prof-pills">
           <div className="dcd-prof-pill">ID: {profileData.aarogyadootIdNumber || profileData.id || 'N/A'}</div>
           <div className="dcd-prof-pill">Joined: {getJoinedDate()}</div>
           <div className="dcd-prof-pill">Status: {profileData.status || 'Active'}</div>
          </div>
         </div>
        </div>
       </div>

       <div className="dcd-prof-panel">
        <div className="dcd-prof-label">Quick Contact</div>
        <div className="dcd-prof-list">
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Mobile Number</div><div className="dcd-prof-item-v">{profileData.mobileNumber || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Email</div><div className="dcd-prof-item-v">{profileData.email || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">District</div><div className="dcd-prof-item-v">{profileData.district || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">State</div><div className="dcd-prof-item-v">{profileData.state || 'N/A'}</div></div>
        </div>
       </div>

       <div className="dcd-prof-panel">
        <div className="dcd-prof-label">Address</div>
        <div className="dcd-prof-list">
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Address Line 1</div><div className="dcd-prof-item-v">{profileData.addressLine1 || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Address Line 2</div><div className="dcd-prof-item-v">{profileData.addressLine2 || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">City / State</div><div className="dcd-prof-item-v">{[profileData.city, profileData.state].filter(Boolean).join(', ') || 'N/A'}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">PIN Code</div><div className="dcd-prof-item-v">{profileData.pinCode || 'N/A'}</div></div>
        </div>
       </div>

       <div className="dcd-prof-panel">
        <div className="dcd-prof-label">District Snapshot</div>
        <div className="dcd-prof-list">
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Taluka Coordinators</div><div className="dcd-prof-item-v">{tcs.length}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Total Aarogyadoots</div><div className="dcd-prof-item-v">{stats.totalADs}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Today's Registrations</div><div className="dcd-prof-item-v">{stats.totalReg}</div></div>
         <div className="dcd-prof-item"><div className="dcd-prof-item-l">Active TCs</div><div className="dcd-prof-item-v">{stats.activeTCs}</div></div>
        </div>
       </div>
      </div>
     )}

     {activeNav === 'edit-profile' && (
      <div className="dcd-edit-wrap">
       {/* <div className="dcd-inline-note info">This keeps the old edit-profile behavior for DC users, but inside the DC dashboard itself.</div> */}
       <div className="dcd-edit-sec">
        <div className="dcd-edit-title">Personal Information</div>
        <div className="dcd-edit-grid">
         <div className="dcd-edit-field"><label>First Name</label><input type="text" name="firstName" value={profileDraft.firstName || ''} onChange={handleProfileDraftChange} placeholder="Enter first name" /></div>
         <div className="dcd-edit-field"><label>Last Name</label><input type="text" name="lastName" value={profileDraft.lastName || ''} onChange={handleProfileDraftChange} placeholder="Enter last name" /></div>
         <div className="dcd-edit-field"><label>Email</label><input type="email" name="email" value={profileDraft.email || ''} onChange={handleProfileDraftChange} placeholder="Enter email" /></div>
         <div className="dcd-edit-field"><label>Mobile Number</label><input type="tel" name="mobileNumber" value={profileDraft.mobileNumber || ''} onChange={handleProfileDraftChange} placeholder="Enter mobile number" /></div>
        </div>
       </div>

       <div className="dcd-edit-sec">
        <div className="dcd-edit-title">Address Information</div>
        <div className="dcd-edit-grid">
         <div className="dcd-edit-field full"><label>Address Line 1</label><input type="text" name="addressLine1" value={profileDraft.addressLine1 || ''} onChange={handleProfileDraftChange} placeholder="Enter street address" /></div>
         <div className="dcd-edit-field full"><label>Address Line 2</label><input type="text" name="addressLine2" value={profileDraft.addressLine2 || ''} onChange={handleProfileDraftChange} placeholder="Enter area or town name" /></div>
         <div className="dcd-edit-field"><label>District</label><input type="text" name="district" value={profileDraft.district || ''} onChange={handleProfileDraftChange} placeholder="Enter district" /></div>
         <div className="dcd-edit-field"><label>State</label><input type="text" name="state" value={profileDraft.state || ''} onChange={handleProfileDraftChange} placeholder="Enter state" /></div>
         <div className="dcd-edit-field"><label>City</label><input type="text" name="city" value={profileDraft.city || ''} onChange={handleProfileDraftChange} placeholder="Enter city" /></div>
         <div className="dcd-edit-field"><label>PIN Code</label><input type="text" name="pinCode" value={profileDraft.pinCode || ''} onChange={handleProfileDraftChange} placeholder="Enter PIN code" />{loadingAddress && <div className="dcd-edit-help">Updating district and state from PIN code...</div>}</div>
        </div>
       </div>

       <div className="dcd-edit-actions">
        <button className="dcd-btn dcd-btn-secondary" onClick={() => { setProfileDraft(profileData); setActiveNav('view-profile'); setProfileMessage(''); }}>Cancel</button>
        <button className="dcd-btn dcd-btn-primary" onClick={handleSaveProfile}>Save Changes</button>
       </div>
      </div>
     )}

     {activeNav === 'card' && <MemberCard member={profileData} userInfo={getStoredUserInfo()} />}

     {activeNav === 'docs' && (
      <div>
       <p className="dcd-empty-copy" style={{ marginBottom:20 }}>Note: Downloads Our Documents and follow the user manual for registration and creating users.</p>
       <div className="dcd-docs">
        <button className="dcd-doc-btn" onClick={() => window.open('API/uploads/docs/All_Documents.pdf', '_blank')}>Our Documents</button>
        <button className="dcd-doc-btn" onClick={() => window.open('API/uploads/docs/UserManual.pdf', '_blank')}>User Manual</button>
       </div>
      </div>
     )}
    </div>
   </div>
  );
 };

 if (loading) return (
  <div className="dcd"><style>{CSS}</style>
   <div className="dcd-orb dcd-orb1" /><div className="dcd-orb dcd-orb2" />
   <div className="dcd-load"><div className="dcd-spinner" /><div style={{ fontSize:14, color:'#64748b' }}>Loading DC Dashboard...</div></div>
  </div>
 );

 return (
  <div className="dcd dcd--light">
   <style>{CSS}</style>
   <div className="dcd-orb dcd-orb1" /><div className="dcd-orb dcd-orb2" /><div className="dcd-orb dcd-orb3" /><div className="dcd-orb dcd-orb4" />

   {/* SIDEBAR */}
   <aside className="dcd-sb">
    <div className="dcd-sb-logo">
     <div className="dcd-sb-icon">A</div>
     <div><div className="dcd-sb-title">Aarogya</div><div className="dcd-sb-sub">District Command Center</div></div>
    </div>

    <div className="dcd-pc">
     <div className="dcd-pc-glow" />
     <div style={{ position:'relative', zIndex:1 }}>
      <div className="dcd-pc-av">{ini(dc?.name)}</div>
      <div className="dcd-pc-name">{dc?.name}</div>
      <div className="dcd-pc-desg">{dc?.designation}</div>
      <div className="dcd-pc-loc"> {dc?.district}, {dc?.state}</div>
      <div className="dcd-pc-meta">
       <div className="dcd-pc-mi"><div className="dcd-pc-mv">{tcs.length}</div><div className="dcd-pc-ml">TCs</div></div>
       <div className="dcd-pc-mi"><div className="dcd-pc-mv">{stats.totalADs}</div><div className="dcd-pc-ml">Aarogyadoots</div></div>
       <div className="dcd-pc-mi"><div className="dcd-pc-mv" style={{ color:'#34d399' }}>{stats.activeTCs}</div><div className="dcd-pc-ml">Active TCs</div></div>
      </div>
     </div>
    </div>

    <div style={{ marginBottom:8 }}>
     <div className="dcd-nl">Menu</div>
     {[
      { id:'dashboard', icon:'D', label:'Dashboard', action:() => setActiveNav('dashboard') },
      { id:'view-profile', icon:'P', label:'View Profile', action:() => openProfileSection('view-profile') },
      { id:'edit-profile', icon:'E', label:'Edit Profile', action:() => openProfileSection('edit-profile') },
      { id:'card', icon:'C', label:'Download Card', action:() => openProfileSection('card') },
      { id:'docs', icon:'Doc', label:'Documents', action:() => openProfileSection('docs') },
      { id:'logout', icon:'Out', label:'Logout', action:handleLogout },
     ].map(i => (
      <div key={i.id} className={`dcd-ni ${activeNav === i.id ? 'dcd-ni-act' : ''}`} onClick={i.action}>
       <span style={{ fontSize:16 }}>{i.icon}</span><span>{i.label}</span>
      </div>
     ))}
    </div>
    <div className="dcd-sb-ft">
     <div style={{ fontSize:11, color:'#475569' }}>Aarogya Portal v2.1.0</div>
     <div style={{ fontSize:10, color:'#334155', marginTop:4 }}> 2024 Health Department</div>
    </div>
   </aside>

   {/* MAIN */}
   <main className="dcd-main">
    {/* HEADER */}
    <div className="dcd-hdr">
     <div>
      <div className="dcd-hdr-t">District Coordinator</div>
      <div className="dcd-hdr-st">
       <span className="dcd-live" />
       <span>{dateStr} {timeStr}</span>
       <span style={{ color:'#475569' }}>|</span>
       <span>DC: {dc?.name} {dc?.district} District</span>
      </div>
     </div>
     <div className="dcd-hdr-r">
      <div className="dcd-dbtn" onClick={handleBackToMember}>Back</div>
      <div className="dcd-dbtn">Today <span style={{ color:'#64748b', fontSize:12 }}>v</span></div>
      <div className="dcd-nbtn" onClick={() => setShowNotif(true)}>!{unread > 0 && <div className="dcd-ndot" />}</div>
      <div className="dcd-av">{ini(dc?.name)}</div>
     </div>
    </div>

    {PROFILE_NAV_ITEMS.includes(activeNav) ? renderProfileContent() : (
    <>
    {/* SUMMARY CARDS */}
    <div className="dcd-sg">
     {[
      { icon:'TC', label:'Taluka Coordinators', value:tcs.length, grad:'linear-gradient(135deg,#8b5cf6,#7c3aed)', glow:'#8b5cf6', border:'rgba(139,92,246,0.2)', trend:`${stats.activeTCs} active`, up:true },
      { icon:'AD', label:'Total Aarogyadoots', value:stats.totalADs, grad:'linear-gradient(135deg,#06b6d4,#0891b2)', glow:'#06b6d4', border:'rgba(6,182,212,0.2)', trend:`${stats.activeADs} active`, up:true },
      { icon:'Reg', label:"Today's Registrations", value:stats.totalReg, grad:'linear-gradient(135deg,#3b82f6,#2563eb)', glow:'#3b82f6', border:'rgba(59,130,246,0.2)', trend:'+15% vs yesterday', up:true },
      { icon:'Tgt', label:'ADs On Target', value:stats.adTargetDone, grad:'linear-gradient(135deg,#10b981,#059669)', glow:'#10b981', border:'rgba(16,185,129,0.2)', trend:`of ${stats.totalADs} total`, up:true },
      { icon:'!', label:'Needs Attention', value:stats.attention.length, grad:'linear-gradient(135deg,#f59e0b,#d97706)', glow:'#f59e0b', border:'rgba(245,158,11,0.2)', trend:'TCs below 30%', up:false },
     ].map((c,idx) => (
      <div key={idx} className="dcd-sc" style={{ border:`1px solid ${c.border}`, animation:`dSlideUp 0.5s ease ${idx*80}ms both` }}>
       <div className="dcd-sc-glow" style={{ background:c.glow }} />
       <div style={{ position:'relative', zIndex:1 }}>
        <div className="dcd-sc-ico" style={{ background:c.grad, boxShadow:`0 4px 16px ${c.glow}40` }}>{c.icon}</div>
        <div className="dcd-sc-val"><AnimNum value={c.value} /></div>
        <div className="dcd-sc-lbl">{c.label}</div>
        <div className={`dcd-sc-tr ${c.up ? 'dcd-tr-up' : 'dcd-tr-dn'}`}>{c.up ? '' : ''} {c.trend}</div>
       </div>
      </div>
     ))}
    </div>

    {/* HIERARCHY CHART */}
    <div className="dcd-sec" style={{ animation:'dSlideUp 0.5s ease 0.4s both' }}>
     <div className="dcd-sec-t"><span>*</span>DC Daily Follow-Up Taluka-wise Registration Summary</div>
     <div className="dcd-sec-st">Real-time registration data from all {tcs.length} Taluka Coordinators under {dc?.name} {dc?.district} District</div>
     <div className="dcd-hier">
      <div className="dcd-dcn">
       <div className="dcd-dcn-l">District Coordinator</div>
       <div className="dcd-dcn-v"><AnimNum value={stats.totalReg} /></div>
       <div className="dcd-dcn-n">{dc?.name}</div>
       <div className="dcd-dcn-sub">{dc?.district} District {tcs.length} Talukas</div>
      </div>
      <div className="dcd-conn"><SVGConn count={tcs.length} /></div>
      <div className="dcd-bars">
       {tcs.map((tc,idx) => {
        const bh = Math.max((tc.registrationsToday / (stats.maxReg||1)) * 150, 22);
        const isH = hovBar === idx;
        return (
         <div key={tc.id} className="dcd-bw" onMouseEnter={() => setHovBar(idx)} onMouseLeave={() => setHovBar(null)} onClick={() => setSelTC(tc)}>
          {isH && (
           <div className="dcd-btt">
            <div className="dcd-btt-n">{tc.name}</div>
            <div className="dcd-btt-r"> {tc.taluka} Taluka</div>
            <div className="dcd-btt-r">Today: <span style={{ color:'#a78bfa', fontWeight:600 }}>{tc.registrationsToday}</span> / {tc.target} target</div>
            <div className="dcd-btt-r">Aarogyadoots: <span style={{ color:'#f1f5f9', fontWeight:600 }}>{tc.totalAarogyadoots}</span> ({tc.activeAarogyadoots} active)</div>
            <div className="dcd-btt-r">ADs on Target: <span style={{ color:'#34d399', fontWeight:600 }}>{tc.targetAchievedADs}</span></div>
            <div className="dcd-btt-r">Top: <span style={{ color:'#fbbf24' }}>{tc.topPerformer}</span></div>
           </div>
          )}
          <div className="dcd-bval">{tc.registrationsToday}</div>
          <div className="dcd-bar" style={{ height:bh, background:BAR_GRADIENTS[idx%13], animation:`dGrow 0.8s ease ${0.5+idx*0.07}s both` }}>
           <div className="dcd-bshim" />
           {calcProgress(tc.registrationsToday, tc.target) >= 80 && <div className="dcd-bstar">*</div>}
          </div>
          <div className="dcd-blbl">{tc.taluka}</div>
         </div>
        );
       })}
      </div>
      <div className="dcd-total"><b>{stats.totalReg}</b> Total Registrations across {tcs.length} Talukas {stats.totalADs} Aarogyadoots</div>
     </div>
    </div>

    {/* THREE COLUMN: Performance + Rankings + Activity */}
    <div className="dcd-3col">
     {/* Donut */}
     <div className="dcd-sec" style={{ animation:'dSlideUp 0.5s ease 0.6s both', padding:22 }}>
      <div className="dcd-sec-t"><span>*</span>Taluka Distribution</div>
      <div className="dcd-sec-st">Registration share by taluka</div>
      <div style={{ display:'flex', justifyContent:'center', padding:'12px 0' }}>
       <Donut data={donutData} size={170} />
      </div>
      <div className="dcd-pp" style={{ marginTop:12 }}>
       <div className="dcd-pp-hd"><span className="dcd-pp-lb">District Target</span><span className="dcd-pp-pc" style={{ color:'#a78bfa' }}>{overallProg}%</span></div>
       <div className="dcd-pbar"><div className="dcd-pfill" style={{ width:`${Math.min(overallProg,100)}%`, background:'linear-gradient(90deg,#8b5cf6,#6366f1)' }} /></div>
       <div className="dcd-pp-ft"><span>{stats.totalReg} done</span><span>{stats.totalTarget} target</span></div>
      </div>
     </div>

     {/* Rankings */}
     <div className="dcd-sec" style={{ animation:'dSlideUp 0.5s ease 0.7s both', padding:22 }}>
      <div className="dcd-sec-t"><span>*</span>Taluka Rankings</div>
      <div className="dcd-sec-st">Today's performance leaderboard</div>
      <div style={{ maxHeight:340, overflowY:'auto' }}>
       {rankings.slice(0,8).map((tc,idx) => {
        const pct = (tc.registrationsToday / (stats.maxReg||1)) * 100;
        const medal = idx === 0 ? '' : idx === 1 ? '' : idx === 2 ? '' : '';
        return (
         <div key={tc.id} className="dcd-rank" onClick={() => setSelTC(tc)} style={{ animation:`dSlideUp 0.4s ease ${0.8+idx*0.06}s both` }}>
          <div className="dcd-rank-pos" style={{ background:`${SOLID_COLORS[idx%13]}15`, color:SOLID_COLORS[idx%13] }}>
           {medal || `#${idx+1}`}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
           <div style={{ fontSize:13, fontWeight:600, color:'#f1f5f9', display:'flex', justifyContent:'space-between' }}>
            <span>{tc.taluka}</span>
            <span style={{ color:SOLID_COLORS[idx%13], fontWeight:800 }}>{tc.registrationsToday}</span>
           </div>
           <div style={{ fontSize:11, color:'#64748b', marginBottom:6 }}>{tc.name} {tc.totalAarogyadoots} ADs</div>
           <div className="dcd-rank-bar">
            <div className="dcd-rank-fill" style={{ width:`${pct}%`, background:BAR_GRADIENTS[idx%13] }} />
           </div>
          </div>
         </div>
        );
       })}
      </div>
     </div>

     {/* Activity Feed */}
     <div className="dcd-sec" style={{ animation:'dSlideUp 0.5s ease 0.8s both', padding:22 }}>
      <div className="dcd-sec-t" style={{ marginBottom:14 }}>
       <span>*</span>Live Activity
       <span className="dcd-afeed-hd"><span className="dcd-afeed-dot" /> Live</span>
      </div>
      <div className="dcd-afeed-list">
       {acts.map((a,idx) => (
        <div key={a.id} className="dcd-ai" style={{ animation:`dSlideUp 0.4s ease ${0.9+idx*0.04}s both` }}>
         <div className={`dcd-aico dcd-aico-${aClass(a.type)}`}>{aIcon(a.type)}</div>
         <div style={{ flex:1 }}>
          <div className="dcd-atxt"><b>{a.tc}</b> <span className="hl">({a.taluka})</span> {a.action}</div>
          <div className="dcd-atime">{a.time}</div>
         </div>
        </div>
       ))}
      </div>
     </div>
    </div>

    {/* TC TABLE */}
    <div className="dcd-tbl-sec" style={{ animation:'dSlideUp 0.5s ease 0.9s both' }}>
     <div className="dcd-tbl-hd">
      <div>
       <div className="dcd-sec-t"><span>*</span>Taluka Coordinator Management</div>
       <div style={{ fontSize:13, color:'#64748b' }}>Monitor and manage all TCs and their aarogyadoot teams across {dc?.district} district</div>
      </div>
      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
       <div className="dcd-srch">
        <span style={{ color:'#64748b', fontSize:14 }}></span>
        <input placeholder="Search TC name or taluka..." value={search} onChange={e => setSearch(e.target.value)} />
       </div>
       <button className="dcd-fbtn" onClick={() => setFilterSt(f => f === 'all' ? 'active' : f === 'active' ? 'inactive' : 'all')}>
         {filterSt === 'all' ? 'All' : filterSt === 'active' ? 'Active' : 'Inactive'}
       </button>
      </div>
     </div>
     <div style={{ overflowX:'auto' }}>
      <table className="dcd-tbl">
       <thead>
        <tr>
         <th>#</th><th>Taluka Coordinator</th><th>Taluka</th>
         <th className="sort" onClick={() => handleSort('registrationsToday')}>Today's Reg {sortBy==='registrationsToday' ? (sortDir==='desc'?'':'') : ''}</th>
         <th className="sort" onClick={() => handleSort('totalAarogyadoots')}>Aarogyadoots {sortBy==='totalAarogyadoots' ? (sortDir==='desc'?'':'') : ''}</th>
         <th>AD Status</th>
         <th>Target</th>
         <th>Status</th>
         <th className="sort" onClick={() => handleSort('streak')}>Streak {sortBy==='streak' ? (sortDir==='desc'?'':'') : ''}</th>
         <th>Tasks</th>
         <th>Actions</th>
        </tr>
       </thead>
       <tbody>
        {filtered.map((tc,idx) => {
         const prog = calcProgress(tc.registrationsToday, tc.target);
         const ci = tcs.findIndex(t => t.id === tc.id);
         const regCls = prog >= 80 ? '#34d399' : prog >= 50 ? '#fbbf24' : '#f87171';
         const progBg = prog>=80 ? 'linear-gradient(90deg,#34d399,#10b981)' : prog>=50 ? 'linear-gradient(90deg,#fbbf24,#f59e0b)' : 'linear-gradient(90deg,#f87171,#ef4444)';
         return (
          <tr key={tc.id}>
           <td><span className="dcd-rnum" style={{ background:`${SOLID_COLORS[ci%13]}15`, color:SOLID_COLORS[ci%13] }}>{idx+1}</span></td>
           <td>
            <div className="dcd-ucell">
             <div className="dcd-uav" style={{ background:BAR_GRADIENTS[ci%13] }}>{ini(tc.name)}</div>
             <div><div className="dcd-uname">{tc.name}</div><div className="dcd-umeta">{tc.id} {tc.phone}</div></div>
            </div>
           </td>
           <td> {tc.taluka}</td>
           <td>
            <span style={{ fontWeight:800, fontSize:16, color:regCls }}>{tc.registrationsToday}</span>
            <span style={{ color:'#64748b', fontSize:12 }}> / {tc.target}</span>
           </td>
           <td style={{ fontWeight:600 }}>
            <span className="dcd-tbl-adcount">{tc.totalAarogyadoots}</span>
           </td>
           <td>
            <div style={{ display:'flex', gap:6, alignItems:'center' }}>
             <span style={{ color:'#34d399', fontWeight:600, fontSize:12 }}>{tc.activeAarogyadoots}</span>
             {tc.inactiveAarogyadoots > 0 && <span style={{ color:'#f87171', fontWeight:600, fontSize:12 }}>{tc.inactiveAarogyadoots}</span>}
            </div>
           </td>
           <td>
            <div className="dcd-pcell">
             <div className="dcd-pbar dcd-pbar-sm"><div className="dcd-pfill" style={{ width:`${Math.min(prog,100)}%`, background:progBg }} /></div>
             <span className="dcd-ptxt">{Math.round(prog)}%</span>
            </div>
           </td>
           <td>
            <span className={`dcd-sbdg dcd-sbdg-${tc.status==='active'?'a':'i'}`}>
             <span className={`dcd-sdot dcd-sdot-${tc.status==='active'?'a':'i'}`} />{tc.status}
            </span>
           </td>
           <td>
            <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontWeight:600, fontSize:13, color:tc.streak>=20?'#fbbf24':tc.streak>=10?'#34d399':'#94a3b8' }}>
             {tc.streak>=20?'':tc.streak>=10?'':''}{tc.streak}d
            </span>
           </td>
           <td>
            <span style={{ fontSize:12 }}>
             {tc.pendingTasks > 0 ? <span style={{ color:'#fbbf24', fontWeight:600 }}>{tc.pendingTasks} pending</span> : <span style={{ color:'#34d399' }}> Clear</span>}
            </span>
           </td>
           <td>
            <div className="dcd-actcell">
             <span className="dcd-abtn" onClick={e => { e.stopPropagation(); setSelTC(tc); }} title="View"></span>
             <span className="dcd-abtn" title="Message"></span>
             <span className="dcd-abtn" title="Call"></span>
            </div>
           </td>
          </tr>
         );
        })}
       </tbody>
      </table>
     </div>
     {filtered.length === 0 && <div style={{ textAlign:'center', padding:40, color:'#64748b', fontSize:14 }}>No TCs found matching your criteria</div>}
    </div>


    {/* DIRECT USERS TABLE */}
    <div className="dcd-tbl-sec" style={{ animation:'dSlideUp 0.5s ease 0.96s both' }}>
     <div className="dcd-tbl-hd">
      <div>
       <div className="dcd-sec-t"><span>*</span>Users Created By This DC</div>
       <div style={{ fontSize:13, color:'#64748b' }}>Users registered with this DC member ID: {dc?.aarogyadootIdNumber || dc?.id || 'N/A'}</div>
      </div>
     </div>
     <div style={{ overflowX:'auto' }}>
      <table className="dcd-tbl">
       <thead>
        <tr><th>#</th><th>User</th><th>Mobile</th><th>User ID</th><th>Payment</th><th>Location</th><th>Created</th></tr>
       </thead>
       <tbody>
        {directUsers.map((user, idx) => (
         <tr key={user.user_id || idx}>
          <td><span className="dcd-rnum" style={{ background:`${SOLID_COLORS[idx%13]}15`, color:SOLID_COLORS[idx%13] }}>{idx+1}</span></td>
          <td><div className="dcd-ucell"><div className="dcd-uav" style={{background:BAR_GRADIENTS[idx%13]}}>{ini(user.name)}</div><div><div className="dcd-uname">{user.name || 'User'}</div><div className="dcd-umeta">{user.email || 'No email'}</div></div></div></td>
          <td>{user.phone || '-'}</td>
          <td>{user.aarogyadootUserId || user.cardNumber || '-'}</td>
          <td><span className={`dcd-sbdg dcd-sbdg-${String(user.paymentStatus || '').toLowerCase()==='paid'?'a':'i'}`}>{user.paymentStatus || 'N/A'}</span></td>
          <td>{user.taluka || user.district || user.state || '-'}</td>
          <td>{user.createdAgo || '-'}</td>
         </tr>
        ))}
       </tbody>
      </table>
     </div>
     {directUsers.length === 0 && <div style={{ textAlign:'center', padding:28, color:'#64748b', fontSize:14 }}>No users created directly under this DC yet</div>}
    </div>
    {/* QUICK STATS */}
    <div className="dcd-qs" style={{ animation:'dSlideUp 0.5s ease 1s both' }}>
     {[
      { label:'Average Reg / TC', value:stats.avgReg, icon:'Avg', border:'rgba(139,92,246,0.2)', bg:'rgba(139,92,246,0.1)', isText:false },
      { label:'Top Taluka Today', value:stats.top?.taluka || 'N/A', icon:'Top', border:'rgba(251,191,36,0.2)', bg:'rgba(251,191,36,0.1)', isText:true },
      { label:'Inactive Aarogyadoots', value:stats.inactiveADs, icon:'!', border:'rgba(248,113,113,0.2)', bg:'rgba(248,113,113,0.1)', isText:false },
      { label:'All-Time Registrations', value:stats.totalAllReg.toLocaleString(), icon:'All', border:'rgba(16,185,129,0.2)', bg:'rgba(16,185,129,0.1)', isText:true },
     ].map((s,i) => (
      <div key={i} className="dcd-qsi" style={{ border:`1px solid ${s.border}` }}>
       <div className="dcd-qsi-ico" style={{ background:s.bg, border:`1px solid ${s.border}` }}>{s.icon}</div>
       <div><div className="dcd-qsi-v" style={{ fontSize:s.isText?15:22 }}>{s.value}</div><div className="dcd-qsi-l">{s.label}</div></div>
      </div>
     ))}
    </div>

    {/* FOOTER */}
    <div className="dcd-ft">
     <div>Aarogya Management Portal District Coordinator Dashboard</div>
     <div style={{ marginTop:4, color:'#334155' }}>Showing data for <span className="hl">{dc?.district}</span> District, <span className="hl">{dc?.state}</span> {tcs.length} Talukas {stats.totalADs} Aarogyadoots</div>
    </div>
    </>
    )}
   </main>

   {/* MODAL */}
   {selTC && (
    <div className="dcd-modal-bg" onClick={() => setSelTC(null)}>
     <div className="dcd-modal" onClick={e => e.stopPropagation()}>
      <button className="dcd-modal-x" onClick={() => setSelTC(null)}>X</button>
      <div className="dcd-modal-av" style={{ background:BAR_GRADIENTS[tcs.findIndex(t=>t.id===selTC.id)%13] }}>{ini(selTC.name)}</div>
      <div className="dcd-modal-nm">{selTC.name}</div>
      <div className="dcd-modal-id">{selTC.id} Taluka Coordinator {selTC.taluka}</div>
      <div className="dcd-modal-st">
       <span className={`dcd-sbdg dcd-sbdg-${selTC.status==='active'?'a':'i'}`}>
        <span className={`dcd-sdot dcd-sdot-${selTC.status==='active'?'a':'i'}`} />{selTC.status}
       </span>
      </div>
      <div className="dcd-modal-grid">
       {[
        { l:"Today's Registrations", v:selTC.registrationsToday, i:'' },
        { l:'Total Registrations', v:selTC.totalRegistrations.toLocaleString(), i:'' },
        { l:'Daily Target', v:selTC.target, i:'' },
        { l:'Total Aarogyadoots', v:selTC.totalAarogyadoots, i:'' },
        { l:'Active Aarogyadoots', v:selTC.activeAarogyadoots, i:'' },
        { l:'ADs On Target', v:selTC.targetAchievedADs, i:'' },
        { l:'Weekly Average', v:selTC.weeklyAvg, i:'' },
        { l:'Streak', v:`${selTC.streak} days`, i:'' },
        { l:'Pending Tasks', v:selTC.pendingTasks, i:'' },
       ].map((s,i) => (
        <div key={i} className="dcd-modal-sc">
         <div style={{ fontSize:18, marginBottom:4 }}>{s.i}</div>
         <div className="dcd-modal-sv">{s.v}</div>
         <div className="dcd-modal-sl">{s.l}</div>
        </div>
       ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, margin:'0 0 20px' }}>
       <div className="dcd-modal-info"><span>*</span><div><div className="dcd-modal-il">Taluka</div><div className="dcd-modal-iv">{selTC.taluka}</div></div></div>
       <div className="dcd-modal-info"><span>*</span><div><div className="dcd-modal-il">Phone</div><div className="dcd-modal-iv">{selTC.phone}</div></div></div>
       <div className="dcd-modal-info"><span>*</span><div><div className="dcd-modal-il">Top Performer</div><div className="dcd-modal-iv">{selTC.topPerformer}</div></div></div>
      </div>
      <div className="dcd-pp" style={{ marginBottom:20 }}>
       <div className="dcd-pp-hd">
        <span className="dcd-pp-lb">Target Progress</span>
        <span style={{ fontSize:12, fontWeight:700, color:calcProgress(selTC.registrationsToday, selTC.target)>=80?'#34d399':'#fbbf24' }}>
         {calcProgress(selTC.registrationsToday, selTC.target)}%
        </span>
       </div>
       <div className="dcd-pbar" style={{ height:10 }}>
        <div className="dcd-pfill" style={{
         width:`${Math.min(calcProgress(selTC.registrationsToday, selTC.target),100)}%`,
         background:calcProgress(selTC.registrationsToday, selTC.target)>=80 ? 'linear-gradient(90deg,#34d399,#10b981)' : 'linear-gradient(90deg,#fbbf24,#f59e0b)',
        }} />
       </div>
      </div>
      <div className="dcd-modal-acts">
       <button className="dcd-mbtn dcd-mbtn-o"> Message TC</button>
       <button className="dcd-mbtn dcd-mbtn-p"> Call Now</button>
       <button className="dcd-mbtn dcd-mbtn-o"> View TC Dashboard</button>
      </div>
     </div>
    </div>
   )}

   {/* NOTIFICATIONS */}
   {showNotif && (
    <>
     <div className="dcd-notif-bk" onClick={() => setShowNotif(false)} />
     <div className="dcd-notif">
      <div className="dcd-notif-hd">
       <div className="dcd-notif-t">Notifications</div>
       <button className="dcd-modal-x" onClick={() => setShowNotif(false)}>X</button>
      </div>
      {notifs.map(n => (
       <div key={n.id} className="dcd-nc" style={{ opacity:n.read?0.6:1 }} onClick={() => setNotifs(prev => prev.map(x => x.id===n.id ? {...x, read:true} : x))}>
        <div className="dcd-nc-ct">
         <div className={`dcd-aico dcd-aico-${aClass(n.type)}`}>{aIcon(n.type)}</div>
         <div>
          <div className="dcd-nc-t">{n.title}</div>
          <div className="dcd-nc-d">{n.desc}</div>
          <div className="dcd-nc-tm">{n.time}</div>
         </div>
        </div>
       </div>
      ))}
     </div>
    </>
   )}

   {showLogoutConfirm && (
    <div className="dcd-modal-bg" onClick={() => setShowLogoutConfirm(false)}>
     <div className="dcd-modal dcd-logout-modal" onClick={e => e.stopPropagation()}>
      <button className="dcd-modal-x" onClick={() => setShowLogoutConfirm(false)}>X</button>
      <div className="dcd-logout-top">
       <div className="dcd-logout-chip"></div>
       <div className="dcd-logout-title">Confirm Logout</div>
       <div className="dcd-logout-sub">Leave the District Coordinator dashboard with a clean, intentional sign out.</div>
      </div>
      <div className="dcd-logout-body">
       <div className="dcd-logout-copy">
        Are you sure you want to logout from your account? You will need to sign in again to access the DC dashboard and profile tools.
       </div>
       <div className="dcd-logout-actions">
        <button className="dcd-btn dcd-btn-ghost" onClick={() => setShowLogoutConfirm(false)}>Stay Here</button>
        <button className="dcd-btn dcd-btn-danger" onClick={confirmLogout}>Yes, Logout</button>
       </div>
      </div>
     </div>
    </div>
   )}
  </div>
 );
};

export default DCDashboard;









