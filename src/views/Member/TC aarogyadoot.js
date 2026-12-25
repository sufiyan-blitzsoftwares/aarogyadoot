// src/pages/TCDashboard.jsx
// Single file TC Dashboard - Copy paste this entire file

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import MemberCard from './MemberCard';


// ===================== MOCK DATA (Replace with your API later) =====================
const MOCK_TC = {
  id: 'TC001',
  name: 'Priya Sharma',
  designation: 'Taluka Coordinator',
  taluka: 'Mulshi',
  district: 'Pune',
  phone: '+91 98765 43210',
  email: 'priya.sharma@aarogya.gov.in',
  joinDate: '2023-06-15',
};

const MOCK_AAROGYADOOTS = [
  { id: 'AD001', name: 'Ramesh Patil', phone: '9876543201', village: 'Pirangut', registrationsToday: 5, totalRegistrations: 342, status: 'active', lastActive: '2024-01-15T10:30:00', target: 8, streak: 12 },
  { id: 'AD002', name: 'Sunita Jadhav', phone: '9876543202', village: 'Paud', registrationsToday: 2, totalRegistrations: 287, status: 'active', lastActive: '2024-01-15T09:15:00', target: 8, streak: 5 },
  { id: 'AD003', name: 'Ganesh More', phone: '9876543203', village: 'Lavale', registrationsToday: 7, totalRegistrations: 456, status: 'active', lastActive: '2024-01-15T11:00:00', target: 8, streak: 20 },
  { id: 'AD004', name: 'Meena Kale', phone: '9876543204', village: 'Hinjewadi', registrationsToday: 3, totalRegistrations: 198, status: 'active', lastActive: '2024-01-15T08:45:00', target: 8, streak: 3 },
  { id: 'AD005', name: 'Suresh Wagh', phone: '9876543205', village: 'Mulshi', registrationsToday: 4, totalRegistrations: 312, status: 'active', lastActive: '2024-01-15T10:00:00', target: 8, streak: 8 },
  { id: 'AD006', name: 'Anita Bhosale', phone: '9876543206', village: 'Bhugaon', registrationsToday: 10, totalRegistrations: 523, status: 'active', lastActive: '2024-01-15T11:30:00', target: 8, streak: 30 },
  { id: 'AD007', name: 'Vijay Shinde', phone: '9876543207', village: 'Maan', registrationsToday: 9, totalRegistrations: 401, status: 'active', lastActive: '2024-01-15T10:45:00', target: 8, streak: 15 },
  { id: 'AD008', name: 'Kavita Pawar', phone: '9876543208', village: 'Nere', registrationsToday: 1, totalRegistrations: 156, status: 'inactive', lastActive: '2024-01-14T16:00:00', target: 8, streak: 0 },
  { id: 'AD009', name: 'Rahul Deshmukh', phone: '9876543209', village: 'Kolvan', registrationsToday: 5, totalRegistrations: 389, status: 'active', lastActive: '2024-01-15T09:30:00', target: 8, streak: 11 },
  { id: 'AD010', name: 'Lata Gaikwad', phone: '9876543210', village: 'Tamhini', registrationsToday: 2, totalRegistrations: 234, status: 'active', lastActive: '2024-01-15T10:15:00', target: 8, streak: 7 },
];

const MOCK_ACTIVITIES = [
  { id: 1, aarogyadoot: 'Anita Bhosale', action: 'Registered new user', user: 'Sanjay Kumar', time: '2 min ago', type: 'registration' },
  { id: 2, aarogyadoot: 'Vijay Shinde', action: 'Registered new user', user: 'Priya Devi', time: '5 min ago', type: 'registration' },
  { id: 3, aarogyadoot: 'Ganesh More', action: 'Completed health check', user: 'Ramesh Yadav', time: '10 min ago', type: 'health' },
  { id: 4, aarogyadoot: 'Ramesh Patil', action: 'Registered new user', user: 'Meena Bai', time: '15 min ago', type: 'registration' },
  { id: 5, aarogyadoot: 'Anita Bhosale', action: 'Registered new user', user: 'Arun Sharma', time: '20 min ago', type: 'registration' },
  { id: 6, aarogyadoot: 'Kavita Pawar', action: 'Went inactive', user: '-', time: '1 hour ago', type: 'alert' },
  { id: 7, aarogyadoot: 'Suresh Wagh', action: 'Registered new user', user: 'Geeta Patil', time: '1.5 hours ago', type: 'registration' },
  { id: 8, aarogyadoot: 'Rahul Deshmukh', action: 'Target achieved!', user: '-', time: '2 hours ago', type: 'achievement' },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Kavita Pawar went inactive', desc: 'No activity recorded for 24 hours', time: '1 hour ago', type: 'alert', read: false },
  { id: 2, title: 'Anita Bhosale achieved target!', desc: '10/8 registrations completed today', time: '30 min ago', type: 'achievement', read: false },
  { id: 3, title: 'New user registered', desc: 'By Vijay Shinde in Maan village', time: '5 min ago', type: 'registration', read: true },
  { id: 4, title: 'Weekly report ready', desc: 'Download your weekly performance report', time: '2 hours ago', type: 'info', read: true },
];

// ===================== CONSTANTS =====================
const BAR_GRADIENTS = [
  'linear-gradient(180deg, #60a5fa, #3b82f6)', 'linear-gradient(180deg, #818cf8, #6366f1)',
  'linear-gradient(180deg, #38bdf8, #0ea5e9)', 'linear-gradient(180deg, #2dd4bf, #14b8a6)',
  'linear-gradient(180deg, #34d399, #10b981)', 'linear-gradient(180deg, #a3e635, #84cc16)',
  'linear-gradient(180deg, #fbbf24, #f59e0b)', 'linear-gradient(180deg, #fb923c, #f97316)',
  'linear-gradient(180deg, #f87171, #ef4444)', 'linear-gradient(180deg, #e879f9, #d946ef)',
];

const SOLID_COLORS = ['#3b82f6','#6366f1','#0ea5e9','#14b8a6','#10b981','#84cc16','#f59e0b','#f97316','#ef4444','#d946ef'];

// ===================== CSS (embedded) =====================
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

.tcd{font-family:'Inter','Segoe UI',-apple-system,sans-serif;background:linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#0f172a 100%);min-height:100vh;color:#e2e8f0;display:flex;position:relative;overflow:hidden}
.tcd *{box-sizing:border-box;margin:0;padding:0}
.tcd ::-webkit-scrollbar{width:6px}
.tcd ::-webkit-scrollbar-track{background:rgba(15,23,42,0.5)}
.tcd ::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.2);border-radius:3px}

@keyframes tFloat{0%{transform:translate(0,0) scale(1)}100%{transform:translate(30px,-30px) scale(1.1)}}
@keyframes tFade{from{opacity:0}to{opacity:1}}
@keyframes tSlideUp{from{opacity:0;transform:translateY(20px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes tSlideL{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
@keyframes tSlideR{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes tPulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes tGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes tShimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes tSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes tGlow{0%,100%{box-shadow:0 0 5px rgba(6,182,212,0.3)}50%{box-shadow:0 0 20px rgba(6,182,212,0.5)}}

.tcd-orb{position:fixed;border-radius:50%;filter:blur(80px);opacity:0.12;pointer-events:none;z-index:0}
.tcd-orb1{top:10%;left:20%;width:300px;height:300px;background:#06b6d4;animation:tFloat 10s ease-in-out infinite alternate}
.tcd-orb2{top:60%;left:70%;width:400px;height:400px;background:#3b82f6;animation:tFloat 13s ease-in-out infinite alternate}
.tcd-orb3{top:80%;left:10%;width:250px;height:250px;background:#8b5cf6;animation:tFloat 16s ease-in-out infinite alternate}

.tcd-load{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;width:100%;gap:20px}
.tcd-spinner{width:48px;height:48px;border:4px solid rgba(6,182,212,0.2);border-top-color:#06b6d4;border-radius:50%;animation:tSpin 0.8s linear infinite}

.tcd-sb{width:280px;min-height:100vh;background:rgba(15,23,42,0.8);backdrop-filter:blur(20px);border-right:1px solid rgba(148,163,184,0.1);padding:24px 16px;display:flex;flex-direction:column;position:sticky;top:0;z-index:10;animation:tSlideL 0.6s ease}
.tcd-sb-logo{display:flex;align-items:center;gap:12px;padding:0 8px 24px;border-bottom:1px solid rgba(148,163,184,0.1);margin-bottom:24px}
.tcd-sb-icon{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#06b6d4,#3b82f6);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:#fff;box-shadow:0 4px 15px rgba(6,182,212,0.3)}
.tcd-sb-title{font-size:18px;font-weight:700;background:linear-gradient(135deg,#06b6d4,#3b82f6);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.tcd-sb-sub{font-size:11px;color:#64748b;font-weight:500;letter-spacing:0.5px}

.tcd-pc{background:linear-gradient(135deg,rgba(6,182,212,0.1),rgba(59,130,246,0.1));border:1px solid rgba(6,182,212,0.2);border-radius:16px;padding:20px;margin-bottom:24px;position:relative;overflow:hidden}
.tcd-pc-glow{position:absolute;top:-50%;right:-50%;width:100%;height:100%;background:radial-gradient(circle,rgba(6,182,212,0.15),transparent);pointer-events:none}
.tcd-pc-av{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#06b6d4,#3b82f6);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff;margin-bottom:12px;box-shadow:0 4px 15px rgba(6,182,212,0.3)}
.tcd-pc-name{font-size:16px;font-weight:700;color:#f1f5f9;margin-bottom:4px}
.tcd-pc-desg{font-size:12px;color:#06b6d4;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px}
.tcd-pc-loc{font-size:12px;color:#94a3b8;display:flex;align-items:center;gap:4px}
.tcd-pc-meta{display:flex;gap:8px;margin-top:14px}
.tcd-pc-mi{flex:1;background:rgba(15,23,42,0.5);border-radius:10px;padding:8px;text-align:center}
.tcd-pc-mv{font-size:16px;font-weight:700;color:#f1f5f9}
.tcd-pc-ml{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-top:2px}

.tcd-nl{font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1.5px;padding:0 12px;margin-bottom:8px}
.tcd-ni{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;cursor:pointer;font-size:13px;font-weight:500;color:#94a3b8;border:1px solid transparent;transition:all 0.3s ease;margin-bottom:2px;user-select:none}
.tcd-ni:hover{background:rgba(148,163,184,0.08);color:#e2e8f0}
.tcd-ni-act{font-weight:600;color:#f1f5f9;background:linear-gradient(135deg,rgba(6,182,212,0.15),rgba(59,130,246,0.15));border-color:rgba(6,182,212,0.2)}
.tcd-badge{margin-left:auto;background:linear-gradient(135deg,#06b6d4,#3b82f6);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px}

.tcd-main{flex:1;padding:24px 32px;overflow-y:auto;position:relative;z-index:1;animation:tSlideR 0.6s ease}

.tcd-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;flex-wrap:wrap;gap:12px}
.tcd-hdr-t{font-size:26px;font-weight:800;color:#f1f5f9;letter-spacing:-0.5px}
.tcd-hdr-st{font-size:13px;color:#64748b;margin-top:4px;display:flex;align-items:center;gap:8px}
.tcd-live{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34d399;animation:tPulse 2s infinite}
.tcd-hdr-r{display:flex;align-items:center;gap:12px}
.tcd-dbtn{display:flex;align-items:center;gap:8px;background:rgba(30,41,59,0.8);border:1px solid rgba(148,163,184,0.15);border-radius:12px;padding:8px 16px;color:#e2e8f0;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.3s ease}
.tcd-dbtn:hover{border-color:rgba(6,182,212,0.3);background:rgba(6,182,212,0.05)}
.tcd-nbtn{width:40px;height:40px;border-radius:12px;background:rgba(30,41,59,0.8);border:1px solid rgba(148,163,184,0.15);display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:all 0.3s ease;font-size:18px}
.tcd-nbtn:hover{background:rgba(6,182,212,0.1);border-color:rgba(6,182,212,0.3)}
.tcd-ndot{position:absolute;top:8px;right:8px;width:8px;height:8px;border-radius:50%;background:#ef4444;border:2px solid #1e293b}
.tcd-av{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#06b6d4,#3b82f6);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;cursor:pointer;transition:all 0.3s ease}
.tcd-av:hover{transform:scale(1.05);box-shadow:0 4px 15px rgba(6,182,212,0.3)}

.tcd-sg{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:28px}
.tcd-sc{background:rgba(30,41,59,0.6);backdrop-filter:blur(10px);border-radius:16px;padding:20px;position:relative;overflow:hidden;cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1)}
.tcd-sc:hover{transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
.tcd-sc-glow{position:absolute;top:0;right:0;width:120px;height:120px;opacity:0.15;pointer-events:none;border-radius:50%;filter:blur(30px)}
.tcd-sc-ico{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:14px}
.tcd-sc-val{font-size:28px;font-weight:800;color:#f1f5f9;line-height:1}
.tcd-sc-lbl{font-size:12px;color:#94a3b8;margin-top:6px;font-weight:500}
.tcd-sc-tr{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:2px 8px;border-radius:99px;margin-top:8px}
.tcd-tr-up{color:#34d399;background:rgba(52,211,153,0.1)}
.tcd-tr-dn{color:#f87171;background:rgba(248,113,113,0.1)}

.tcd-sec{background:rgba(30,41,59,0.6);backdrop-filter:blur(10px);border:1px solid rgba(148,163,184,0.1);border-radius:20px;padding:28px;margin-bottom:28px;position:relative;overflow:hidden}
.tcd-sec-t{font-size:18px;font-weight:700;color:#f1f5f9;margin-bottom:4px;display:flex;align-items:center;gap:10px}
.tcd-sec-st{font-size:13px;color:#64748b;margin-bottom:24px}

.tcd-hier{display:flex;flex-direction:column;align-items:center;padding:20px 0}
.tcd-tcn{background:linear-gradient(135deg,#06b6d4,#3b82f6);border-radius:16px;padding:16px 32px;text-align:center;position:relative;box-shadow:0 8px 32px rgba(6,182,212,0.3);cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);z-index:2}
.tcd-tcn:hover{transform:scale(1.05);box-shadow:0 12px 48px rgba(6,182,212,0.4)}
.tcd-tcn-l{font-size:11px;font-weight:700;color:rgba(255,255,255,0.8);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:4px}
.tcd-tcn-v{font-size:32px;font-weight:800;color:#fff}
.tcd-tcn-n{font-size:12px;color:rgba(255,255,255,0.7);margin-top:2px}
.tcd-conn{position:relative;width:100%;height:60px;margin-top:-1px}
.tcd-bars{display:flex;justify-content:center;align-items:flex-end;gap:12px;padding:0 20px;flex-wrap:wrap}
.tcd-bw{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:all 0.3s ease;position:relative}
.tcd-bw:hover{transform:translateY(-4px);z-index:10}
.tcd-bval{font-size:14px;font-weight:700;color:#f1f5f9;margin-bottom:6px}
.tcd-bar{width:48px;border-radius:8px 8px 4px 4px;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);position:relative;transform-origin:bottom}
.tcd-bw:hover .tcd-bar{transform:scaleY(1.05);box-shadow:0 0 20px rgba(6,182,212,0.3)}
.tcd-bshim{position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent);background-size:200% 100%;animation:tShimmer 1.5s infinite;border-radius:8px 8px 4px 4px;opacity:0;transition:opacity 0.3s}
.tcd-bw:hover .tcd-bshim{opacity:1}
.tcd-bstar{position:absolute;top:-4px;left:50%;transform:translateX(-50%);font-size:12px}
.tcd-blbl{font-size:10px;color:#94a3b8;margin-top:8px;text-align:center;max-width:60px;line-height:1.3;font-weight:500}
.tcd-btt{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.95);border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:10px 14px;white-space:nowrap;z-index:100;box-shadow:0 8px 32px rgba(0,0,0,0.4);margin-bottom:8px;animation:tSlideUp 0.2s ease}
.tcd-btt-n{font-weight:700;color:#f1f5f9;font-size:13px;margin-bottom:4px}
.tcd-btt-r{font-size:11px;color:#94a3b8;margin-bottom:2px}
.tcd-total{display:inline-flex;align-items:center;gap:8px;background:rgba(6,182,212,0.1);border:1px solid rgba(6,182,212,0.2);border-radius:99px;padding:8px 20px;margin-top:24px;font-size:14px;font-weight:600;color:#06b6d4}
.tcd-total b{font-weight:800;font-size:18px}

.tcd-2col{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px}

.tcd-donut{display:flex;align-items:center;justify-content:center;gap:40px;padding:20px 0}
.tcd-dleg{display:flex;flex-direction:column;gap:10px}
.tcd-dli{display:flex;align-items:center;gap:10px;font-size:12px;color:#94a3b8}
.tcd-ddot{width:10px;height:10px;border-radius:3px;flex-shrink:0}

.tcd-pp{margin-top:16px;padding:14px;background:rgba(15,23,42,0.5);border-radius:12px;border:1px solid rgba(148,163,184,0.08)}
.tcd-pp-hd{display:flex;justify-content:space-between;margin-bottom:8px}
.tcd-pp-lb{font-size:12px;color:#94a3b8;font-weight:500}
.tcd-pp-pc{font-size:12px;color:#06b6d4;font-weight:700}
.tcd-pbar{width:100%;height:8px;background:rgba(148,163,184,0.1);border-radius:99px;overflow:hidden}
.tcd-pbar-sm{width:80px;height:6px}
.tcd-pfill{height:100%;border-radius:99px;transition:width 2s cubic-bezier(0.4,0,0.2,1)}
.tcd-pp-ft{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:#64748b}

.tcd-afeed-hd{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#34d399;font-weight:600}
.tcd-afeed-dot{width:6px;height:6px;border-radius:50%;background:#34d399;animation:tPulse 2s infinite}
.tcd-afeed-list{max-height:380px;overflow-y:auto}
.tcd-ai{display:flex;align-items:flex-start;gap:14px;padding:14px;border-radius:12px;transition:all 0.3s ease;cursor:pointer;border-bottom:1px solid rgba(148,163,184,0.05)}
.tcd-ai:hover{background:rgba(148,163,184,0.05)}
.tcd-aico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.tcd-aico-reg{background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.2);color:#34d399}
.tcd-aico-hlt{background:rgba(96,165,250,0.1);border:1px solid rgba(96,165,250,0.2);color:#60a5fa}
.tcd-aico-alt{background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);color:#f87171}
.tcd-aico-ach{background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.2);color:#fbbf24}
.tcd-atxt{font-size:13px;color:#cbd5e1;line-height:1.5}
.tcd-atxt b{font-weight:600;color:#f1f5f9}
.tcd-atxt .hl{color:#06b6d4}
.tcd-atime{font-size:11px;color:#64748b;margin-top:2px}

.tcd-tbl-sec{background:rgba(30,41,59,0.6);backdrop-filter:blur(10px);border:1px solid rgba(148,163,184,0.1);border-radius:20px;padding:24px;margin-bottom:28px}
.tcd-tbl-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px}
.tcd-srch{display:flex;align-items:center;gap:8px;background:rgba(15,23,42,0.5);border:1px solid rgba(148,163,184,0.15);border-radius:10px;padding:8px 14px;width:280px;transition:border-color 0.3s}
.tcd-srch:focus-within{border-color:rgba(6,182,212,0.4)}
.tcd-srch input{background:transparent;border:none;outline:none;color:#e2e8f0;font-size:13px;width:100%;font-family:inherit}
.tcd-srch input::placeholder{color:#475569}
.tcd-fbtn{display:flex;align-items:center;gap:6px;background:rgba(15,23,42,0.5);border:1px solid rgba(148,163,184,0.15);border-radius:10px;padding:8px 14px;color:#94a3b8;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit}
.tcd-fbtn:hover{background:rgba(6,182,212,0.1);border-color:rgba(6,182,212,0.3);color:#06b6d4}

.tcd-tbl{width:100%;border-collapse:separate;border-spacing:0 4px}
.tcd-tbl th{text-align:left;padding:10px 14px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;border-bottom:1px solid rgba(148,163,184,0.1);white-space:nowrap}
.tcd-tbl th.sort{cursor:pointer;user-select:none}
.tcd-tbl th.sort:hover{color:#94a3b8}
.tcd-tbl td{padding:12px 14px;font-size:13px;color:#cbd5e1;border-bottom:1px solid rgba(148,163,184,0.05)}
.tcd-tbl tbody tr{transition:all 0.3s;cursor:pointer}
.tcd-tbl tbody tr:hover{background:rgba(6,182,212,0.05)}
.tcd-ucell{display:flex;align-items:center;gap:10px}
.tcd-uav{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#fff;flex-shrink:0}
.tcd-uname{font-weight:600;color:#f1f5f9;font-size:13px}
.tcd-umeta{font-size:11px;color:#64748b}
.tcd-rnum{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;font-weight:700;font-size:12px}
.tcd-pcell{display:flex;align-items:center;gap:8px}
.tcd-ptxt{font-size:11px;color:#94a3b8;font-weight:600}

.tcd-sbdg{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:11px;font-weight:600}
.tcd-sbdg-a{background:rgba(52,211,153,0.1);color:#34d399;border:1px solid rgba(52,211,153,0.2)}
.tcd-sbdg-i{background:rgba(248,113,113,0.1);color:#f87171;border:1px solid rgba(248,113,113,0.2)}
.tcd-sdot{width:6px;height:6px;border-radius:50%}
.tcd-sdot-a{background:#34d399;animation:tPulse 2s infinite}
.tcd-sdot-i{background:#f87171}

.tcd-abtn{width:32px;height:32px;border-radius:8px;background:rgba(148,163,184,0.08);border:1px solid rgba(148,163,184,0.1);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.3s;color:#94a3b8;font-size:14px;margin-right:4px}
.tcd-abtn:hover{background:rgba(6,182,212,0.15);border-color:rgba(6,182,212,0.3);color:#06b6d4}

.tcd-qs{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px}
.tcd-qsi{background:rgba(30,41,59,0.6);backdrop-filter:blur(10px);border-radius:16px;padding:20px;display:flex;align-items:center;gap:16px;cursor:pointer;transition:all 0.4s}
.tcd-qsi:hover{transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
.tcd-qsi-ico{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
.tcd-qsi-v{font-weight:800;color:#f1f5f9}
.tcd-qsi-l{font-size:12px;color:#94a3b8;font-weight:500}

.tcd-modal-bg{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:1000;animation:tFade 0.3s}
.tcd-modal{background:linear-gradient(135deg,#1e293b,#0f172a);border:1px solid rgba(148,163,184,0.15);border-radius:20px;padding:32px;width:500px;max-width:90vw;max-height:90vh;overflow-y:auto;animation:tSlideUp 0.4s cubic-bezier(0.4,0,0.2,1);position:relative}
.tcd-modal-x{position:absolute;top:16px;right:16px;width:32px;height:32px;border-radius:8px;background:rgba(148,163,184,0.1);border:none;color:#94a3b8;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.3s}
.tcd-modal-x:hover{background:rgba(248,113,113,0.2);color:#f87171}
.tcd-modal-av{width:72px;height:72px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;color:#fff;margin:0 auto 16px;box-shadow:0 8px 32px rgba(0,0,0,0.3)}
.tcd-modal-nm{font-size:20px;font-weight:800;color:#f1f5f9;text-align:center}
.tcd-modal-id{font-size:13px;color:#64748b;margin-top:4px;text-align:center}
.tcd-modal-st{text-align:center;margin-top:8px}
.tcd-modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:24px 0}
.tcd-modal-sc{background:rgba(15,23,42,0.5);border:1px solid rgba(148,163,184,0.1);border-radius:12px;padding:16px;text-align:center}
.tcd-modal-sv{font-size:22px;font-weight:800;color:#f1f5f9}
.tcd-modal-sl{font-size:11px;color:#64748b;margin-top:4px}
.tcd-modal-info{display:flex;align-items:center;gap:10px;padding:10px;background:rgba(15,23,42,0.3);border-radius:10px}
.tcd-modal-il{font-size:11px;color:#64748b}
.tcd-modal-iv{font-size:13px;font-weight:600;color:#e2e8f0}
.tcd-modal-acts{display:flex;gap:10px}
.tcd-mbtn{flex:1;padding:12px;border-radius:12px;font-weight:600;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit;text-align:center}
.tcd-mbtn-o{border:1px solid rgba(6,182,212,0.3);background:rgba(6,182,212,0.1);color:#06b6d4}
.tcd-mbtn-o:hover{background:rgba(6,182,212,0.2)}
.tcd-mbtn-p{border:none;background:linear-gradient(135deg,#06b6d4,#3b82f6);color:#fff;box-shadow:0 4px 15px rgba(6,182,212,0.3)}
.tcd-mbtn-p:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(6,182,212,0.4)}
.tcd-logout-modal{width:440px;max-width:92vw;padding:0;overflow:hidden;border-radius:24px}
.tcd-logout-top{padding:26px 28px 20px;background:linear-gradient(135deg,#51b8c8 0%,#3868d0 100%);color:#fff;position:relative;padding-right:96px}
.tcd-logout-chip{display:inline-flex;align-items:center;justify-content:center;width:66px;height:66px;padding:16px;border-radius:20px;background:rgba(255,255,255,0.16);backdrop-filter:blur(10px);font-size:34px;line-height:1;box-shadow:0 10px 24px rgba(0,0,0,0.12);position:absolute;top:34px;right:28px}
.tcd-logout-title{font-size:24px;font-weight:800;letter-spacing:-0.03em}
.tcd-logout-sub{font-size:13px;color:rgba(255,255,255,0.82);margin-top:6px;line-height:1.5}
.tcd-logout-body{padding:22px 28px 28px;background:linear-gradient(180deg,#f8fbfd 0%,#ffffff 100%)}
.tcd-logout-copy{font-size:14px;line-height:1.7;color:#475569;margin-bottom:20px}
.tcd-logout-actions{display:flex;justify-content:flex-end;gap:12px}
.tcd-btn-ghost{background:#fff;border:1px solid #dbe3ee;color:#334155}
.tcd-btn-ghost:hover{background:#f8fafc}
.tcd-btn-danger{background:linear-gradient(135deg,#51b8c8 0%,#3868d0 100%);color:#fff;box-shadow:0 12px 28px rgba(56,104,208,0.26)}
.tcd-btn-danger:hover{transform:translateY(-1px);box-shadow:0 16px 34px rgba(56,104,208,0.32)}

.tcd-notif-bk{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.4);z-index:999}
.tcd-notif{position:fixed;top:0;right:0;bottom:0;width:360px;background:rgba(15,23,42,0.95);backdrop-filter:blur(20px);border-left:1px solid rgba(148,163,184,0.1);z-index:1000;padding:24px;animation:tSlideR 0.3s;overflow-y:auto}
.tcd-notif-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
.tcd-notif-t{font-size:18px;font-weight:700;color:#f1f5f9}
.tcd-nc{padding:14px;border-radius:12px;background:rgba(30,41,59,0.5);border:1px solid rgba(148,163,184,0.08);margin-bottom:10px;cursor:pointer;transition:all 0.3s}
.tcd-nc:hover{background:rgba(30,41,59,0.8);border-color:rgba(148,163,184,0.15)}
.tcd-nc-ct{display:flex;align-items:flex-start;gap:12px}
.tcd-nc-t{font-size:13px;font-weight:600;color:#f1f5f9;margin-bottom:4px}
.tcd-nc-d{font-size:12px;color:#94a3b8;margin-bottom:4px}
.tcd-nc-tm{font-size:11px;color:#64748b}

.tcd-ft{text-align:center;padding:20px;color:#475569;font-size:12px;border-top:1px solid rgba(148,163,184,0.08)}
.tcd-ft .hl{color:#06b6d4}
.tcd-user-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.tcd-user-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:rgba(6,182,212,0.08);border:1px solid rgba(6,182,212,0.16);font-size:11px;font-weight:600;color:#06b6d4}
.tcd-user-loc{font-size:12px;color:#94a3b8;line-height:1.45}
.tcd-user-created{display:flex;flex-direction:column;gap:3px}
.tcd-user-created-main{font-size:12px;font-weight:700;color:#f1f5f9}
.tcd-user-created-sub{font-size:11px;color:#64748b}

.tcd-sb-ft{margin-top:auto;padding:16px 8px;border-top:1px solid rgba(148,163,184,0.1);text-align:center}

.tcd-dli-label{font-weight:500;color:#cbd5e1}
.tcd-btt-total-val{font-weight:600;color:#f1f5f9}
.tcd-td-strong{font-weight:600;color:#e2e8f0}

/* ===== Light theme (Member Dashboard style: teal + light surfaces) ===== */
.tcd--light{background:linear-gradient(135deg,#f8fafc 0%,#ffffff 50%,#f1f5f9 100%);color:#0f172a}
.tcd--light ::-webkit-scrollbar-track{background:rgba(226,232,240,0.65)}
.tcd--light ::-webkit-scrollbar-thumb{background:rgba(100,116,139,0.3)}
.tcd--light .tcd-orb{opacity:0.06}

.tcd--light .tcd-sb{background:#ffffff;border-right:1px solid #e2e8f0;backdrop-filter:none}
.tcd--light .tcd-sb-logo{border-bottom:1px solid #e2e8f0}
.tcd--light .tcd-sb-sub{color:#64748b}
.tcd--light .tcd-pc{background:linear-gradient(135deg,rgba(13,180,185,0.08),rgba(2,107,142,0.08));border:1px solid rgba(13,180,185,0.22)}
.tcd--light .tcd-pc-name,.tcd--light .tcd-pc-mv{color:#0f172a}
.tcd--light .tcd-pc-desg{color:#026b8e}
.tcd--light .tcd-pc-loc,.tcd--light .tcd-pc-ml,.tcd--light .tcd-nl{color:#64748b}
.tcd--light .tcd-pc-mi{background:#ffffff;border:1px solid #e2e8f0}
.tcd--light .tcd-ni{color:#475569}
.tcd--light .tcd-ni:hover{background:rgba(13,180,185,0.08);color:#0f172a}
.tcd--light .tcd-ni-act{color:#0f172a;background:linear-gradient(135deg,rgba(13,180,185,0.12),rgba(2,107,142,0.12));border-color:rgba(13,180,185,0.28)}
.tcd--light .tcd-sb-ft{border-top:1px solid #e2e8f0}

.tcd--light .tcd-hdr-t{color:#0f172a}
.tcd--light .tcd-hdr-st{color:#64748b}
.tcd--light .tcd-dbtn,.tcd--light .tcd-nbtn{background:#ffffff;border:1px solid #dbe3ee;color:#334155}
.tcd--light .tcd-dbtn:hover,.tcd--light .tcd-nbtn:hover{background:rgba(13,180,185,0.08);border-color:rgba(13,180,185,0.35)}
.tcd--light .tcd-ndot{border-color:#ffffff}

.tcd--light .tcd-sc,.tcd--light .tcd-sec,.tcd--light .tcd-tbl-sec,.tcd--light .tcd-qsi{
  background:linear-gradient(180deg,#f8fafb 0%,#ffffff 100%);
  border:1px solid #e2e8f0;
  box-shadow:0 4px 12px rgba(15,23,42,0.04);
  backdrop-filter:none;
}
.tcd--light .tcd-sc:hover,.tcd--light .tcd-qsi:hover{box-shadow:0 12px 30px rgba(2,107,142,0.14)}
.tcd--light .tcd-sc-val,.tcd--light .tcd-sec-t,.tcd--light .tcd-bval,.tcd--light .tcd-btt-n,.tcd--light .tcd-uname,.tcd--light .tcd-qsi-v,.tcd--light .tcd-modal-nm,.tcd--light .tcd-modal-sv,.tcd--light .tcd-notif-t,.tcd--light .tcd-nc-t{color:#0f172a}
.tcd--light .tcd-sc-lbl,.tcd--light .tcd-sec-st,.tcd--light .tcd-blbl,.tcd--light .tcd-dli,.tcd--light .tcd-pp-lb,.tcd--light .tcd-pp-ft,.tcd--light .tcd-atime,.tcd--light .tcd-umeta,.tcd--light .tcd-ptxt,.tcd--light .tcd-qsi-l,.tcd--light .tcd-modal-id,.tcd--light .tcd-modal-sl,.tcd--light .tcd-modal-il,.tcd--light .tcd-nc-d,.tcd--light .tcd-nc-tm{color:#64748b}
.tcd--light .tcd-atxt{color:#475569}
.tcd--light .tcd-atxt b{color:#0f172a}
.tcd--light .tcd-atxt .hl{color:#026b8e}

.tcd--light .tcd-dli-label{color:#475569}
.tcd--light .tcd-btt-total-val{color:#0f172a}
.tcd--light .tcd-td-strong{color:#334155}

.tcd--light .tcd-ai{border-bottom:1px solid #edf2f7}
.tcd--light .tcd-ai:hover{background:rgba(13,180,185,0.06)}
.tcd--light .tcd-tbl th{color:#64748b;border-bottom:1px solid #e2e8f0}
.tcd--light .tcd-tbl td{color:#475569;border-bottom:1px solid #edf2f7}
.tcd--light .tcd-tbl tbody tr:hover{background:rgba(13,180,185,0.05)}

.tcd--light .tcd-srch,.tcd--light .tcd-fbtn{background:#ffffff;border:1px solid #dbe3ee;color:#475569}
.tcd--light .tcd-srch input{color:#0f172a}
.tcd--light .tcd-srch input::placeholder{color:#94a3b8}
.tcd--light .tcd-fbtn:hover{background:rgba(13,180,185,0.08);border-color:rgba(13,180,185,0.35);color:#026b8e}

.tcd--light .tcd-pp{background:#ffffff;border:1px solid #e2e8f0}
.tcd--light .tcd-pbar{background:#e2e8f0}
.tcd--light .tcd-total{background:rgba(13,180,185,0.12);border:1px solid rgba(13,180,185,0.28);color:#026b8e}

.tcd--light .tcd-btt{background:#ffffff;border:1px solid #dbe3ee;box-shadow:0 10px 26px rgba(15,23,42,0.12)}

.tcd--light .tcd-modal-bg{background:rgba(15,23,42,0.35)}
.tcd--light .tcd-modal{background:linear-gradient(180deg,#f8fafb,#ffffff);border:1px solid #e2e8f0}
.tcd--light .tcd-modal-x{background:#f1f5f9;color:#64748b}
.tcd--light .tcd-modal-x:hover{background:#fee2e2;color:#dc2626}
.tcd--light .tcd-modal-sc,.tcd--light .tcd-modal-info{background:#ffffff;border:1px solid #e2e8f0}
.tcd--light .tcd-modal-iv{color:#334155}
.tcd--light .tcd-mbtn-o{border:1px solid rgba(13,180,185,0.35);background:rgba(13,180,185,0.1);color:#026b8e}
.tcd--light .tcd-mbtn-o:hover{background:rgba(13,180,185,0.18)}

.tcd--light .tcd-notif{background:#ffffff;border-left:1px solid #e2e8f0;backdrop-filter:none}
.tcd--light .tcd-nc{background:#f8fafc;border:1px solid #e2e8f0}
.tcd--light .tcd-nc:hover{background:#f1f5f9;border-color:#dbe3ee}
.tcd--light .tcd-ft{color:#64748b;border-top:1px solid #e2e8f0}
.tcd--light .tcd-user-chip{background:rgba(13,180,185,0.08);border-color:rgba(13,180,185,0.2);color:#026b8e}
.tcd--light .tcd-user-loc{color:#64748b}
.tcd--light .tcd-user-created-main{color:#0f172a}
.tcd--light .tcd-user-created-sub{color:#64748b}

.tcd--light .tcd-donut-num{fill:#0f172a}
.tcd--light .tcd-donut-sub{fill:#64748b}

.tcd-prof{background:linear-gradient(180deg,#f8fafb 0%,#ffffff 100%);border:1px solid #e2e8f0;border-radius:24px;box-shadow:0 10px 30px rgba(15,23,42,0.06);overflow:hidden}
.tcd-prof-head{padding:26px 30px;background:linear-gradient(135deg,#0891b2,#3b82f6);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:16px}
.tcd-prof-title{font-size:30px;font-weight:800;letter-spacing:-0.02em}
.tcd-prof-sub{font-size:13px;color:rgba(255,255,255,0.8);margin-top:6px}
.tcd-prof-tabs{display:flex;flex-wrap:wrap;gap:10px;padding:18px 24px;border-bottom:1px solid #e2e8f0;background:#fff}
.tcd-prof-tab{padding:10px 16px;border-radius:12px;border:1px solid #dbe3ee;background:#fff;color:#475569;font-size:13px;font-weight:700;cursor:pointer;transition:all 0.25s ease}
.tcd-prof-tab:hover{background:rgba(8,145,178,0.06);border-color:rgba(8,145,178,0.3);color:#0f172a}
.tcd-prof-tab.is-active{background:linear-gradient(135deg,rgba(8,145,178,0.12),rgba(59,130,246,0.12));border-color:rgba(8,145,178,0.28);color:#0f172a}
.tcd-prof-body{padding:28px}
.tcd-prof-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:20px}
.tcd-prof-panel{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:22px;box-shadow:0 6px 18px rgba(15,23,42,0.04)}
.tcd-prof-hero{display:flex;align-items:flex-start;gap:18px}
.tcd-prof-av{width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,#06b6d4,#3b82f6);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;color:#fff;box-shadow:0 10px 24px rgba(6,182,212,0.2)}
.tcd-prof-name{font-size:28px;font-weight:800;color:#0f172a;line-height:1.1}
.tcd-prof-role{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(8,145,178,0.08);color:#0369a1;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-top:10px}
.tcd-prof-pills{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.tcd-prof-pill{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:#f8fafc;border:1px solid #e2e8f0;color:#334155;font-size:12px;font-weight:600}
.tcd-prof-label{font-size:12px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:14px}
.tcd-prof-list{display:flex;flex-direction:column;gap:14px}
.tcd-prof-item{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #edf2f7}
.tcd-prof-item:last-child{padding-bottom:0;border-bottom:none}
.tcd-prof-item-l{font-size:13px;font-weight:700;color:#64748b}
.tcd-prof-item-v{font-size:14px;font-weight:600;color:#0f172a;text-align:right}
.tcd-edit-wrap{display:flex;flex-direction:column;gap:22px}
.tcd-edit-sec{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:24px;box-shadow:0 6px 18px rgba(15,23,42,0.04)}
.tcd-edit-title{font-size:20px;font-weight:800;color:#0f172a;margin-bottom:18px}
.tcd-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.tcd-edit-field{display:flex;flex-direction:column;gap:8px}
.tcd-edit-field.full{grid-column:1/-1}
.tcd-edit-field label{font-size:13px;font-weight:700;color:#475569}
.tcd-edit-field input{width:100%;padding:14px 16px;border-radius:14px;border:1px solid #dbe3ee;background:#fff;font-size:14px;color:#0f172a;outline:none;transition:border-color 0.2s, box-shadow 0.2s;font-family:inherit}
.tcd-edit-field input:focus{border-color:rgba(8,145,178,0.4);box-shadow:0 0 0 4px rgba(8,145,178,0.12)}
.tcd-edit-field input::placeholder{color:#94a3b8}
.tcd-edit-help{font-size:12px;color:#64748b}
.tcd-edit-actions{display:flex;justify-content:flex-end;gap:12px}
.tcd-btn{padding:12px 18px;border-radius:14px;font-size:14px;font-weight:700;border:none;cursor:pointer;transition:all 0.25s ease;font-family:inherit}
.tcd-btn-secondary{background:#fff;color:#334155;border:1px solid #dbe3ee}
.tcd-btn-secondary:hover{background:#f8fafc}
.tcd-btn-primary{background:linear-gradient(135deg,#0891b2,#3b82f6);color:#fff;box-shadow:0 10px 24px rgba(59,130,246,0.2)}
.tcd-btn-primary:hover{transform:translateY(-1px)}
.tcd-inline-note{margin-bottom:18px;padding:13px 16px;border-radius:14px;font-size:13px;font-weight:600}
.tcd-inline-note.success{background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.2);color:#047857}
.tcd-inline-note.info{background:rgba(8,145,178,0.08);border:1px solid rgba(8,145,178,0.2);color:#0369a1}
.tcd-docs{display:flex;flex-wrap:wrap;gap:14px}
.tcd-doc-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 18px;border-radius:16px;border:none;background:linear-gradient(135deg,#51b8c8 0%,#3868d0 100%);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.25s ease;box-shadow:0 10px 24px rgba(56,104,208,0.24)}
.tcd-doc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(56,104,208,0.30)}
.tcd-empty-copy{font-size:14px;color:#64748b;line-height:1.7}
.tcd-prof-body .visiting-card-container{min-height:auto;padding:20px 0 8px;background:transparent}
.tcd-prof-body .visiting-card-wrapper{max-width:450px;margin:0 auto;display:flex;flex-direction:column;align-items:center}
.tcd-prof-body .visiting-card{width:450px;max-width:100%;aspect-ratio:1.8 / 1}
.tcd-prof-body .card-left-accent{background:linear-gradient(180deg,#51b8c8 0%,#3868d0 100%)}
.tcd-prof-body .card-right-details{padding:16px 16px 12px 16px}
.tcd-prof-body .card-header-section{margin-bottom:8px}
.tcd-prof-body .company-header{gap:6px;margin-bottom:4px}
.tcd-prof-body .company-logo{width:24px;height:24px}
.tcd-prof-body .company-name{font-size:0.72rem;letter-spacing:1px;line-height:1;color:#44adc6}
.tcd-prof-body .card-member-name{font-size:0.98rem;line-height:1.15;margin-bottom:2px}
.tcd-prof-body .card-member-id-visiting{font-size:0.72rem;line-height:1.1;color:#2f7aa1}
.tcd-prof-body .card-details-grid{gap:5px;margin-bottom:6px}
.tcd-prof-body .card-detail-row{gap:7px;font-size:0.7rem;line-height:1.32}
.tcd-prof-body .card-detail-label{min-width:18px;display:inline-flex;justify-content:center;color:#44adc6}
.tcd-prof-body .card-detail-value{font-size:0.7rem;line-height:1.32}
.tcd-prof-body .card-footer-section{padding-top:6px;font-size:0.6rem}
.tcd-prof-body .card-organization{color:#44adc6}
.tcd-prof-body .card-status-badge{padding:6px 14px}
.tcd-prof-body .card-upload-section{margin-bottom:12px;padding-top:12px}
.tcd-prof-body .file-input-wrapper{display:flex;justify-content:center;width:100%}
.tcd-prof-body .card-download-section{margin-top:10px;gap:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:360px;width:100%}
.tcd-prof-body .btn-upload-picture,
.tcd-prof-body .btn-download-visiting,
.tcd-prof-body .btn-print-visiting{padding:11px 18px;font-size:0.92rem;border-radius:12px;justify-content:center;min-width:0}
.tcd-prof-body .btn-upload-picture{min-width:148px;background:linear-gradient(135deg,#51b8c8 0%,#3868d0 100%);box-shadow:0 10px 24px rgba(56,104,208,0.24)}
.tcd-prof-body .btn-download-visiting{background:linear-gradient(135deg,#51b8c8 0%,#3868d0 100%);box-shadow:0 10px 24px rgba(56,104,208,0.24)}
.tcd-prof-body .btn-print-visiting{grid-column:1 / -1;max-width:160px;justify-self:center;border-color:rgba(81,184,200,0.55);color:#2f5878}
.tcd-prof-body .btn-print-visiting:hover{border-color:#51b8c8;color:#3868d0;background:#eef7fb}

@media(max-width:1280px){.tcd-sg{grid-template-columns:repeat(2,1fr)}.tcd-qs{grid-template-columns:repeat(2,1fr)}}
@media(max-width:1024px){.tcd-2col{grid-template-columns:1fr}.tcd-sb{width:240px}.tcd-prof-grid,.tcd-edit-grid{grid-template-columns:1fr}}
@media(max-width:768px){.tcd{flex-direction:column}.tcd-sb{width:100%;min-height:auto;position:relative}.tcd-main{padding:16px}.tcd-sg{grid-template-columns:1fr}.tcd-qs{grid-template-columns:1fr}.tcd-tbl-hd{flex-direction:column;align-items:stretch}.tcd-srch{width:100%}.tcd-hdr{flex-direction:column;align-items:flex-start}.tcd-notif{width:100%}.tcd-prof-head{padding:22px;align-items:flex-start;flex-direction:column}.tcd-prof-body{padding:20px}.tcd-edit-actions{flex-direction:column}.tcd-btn{width:100%}.tcd-prof-body .visiting-card-container{padding:16px 6px 12px}.tcd-prof-body .visiting-card{width:100%}.tcd-prof-body .card-download-section{grid-template-columns:1fr;max-width:100%}.tcd-prof-body .btn-upload-picture,.tcd-prof-body .btn-download-visiting,.tcd-prof-body .btn-print-visiting{width:100%;justify-content:center;max-width:none}.tcd-logout-body,.tcd-logout-top{padding-left:20px;padding-right:20px}.tcd-logout-actions{flex-direction:column}}
`;

// ===================== HELPER COMPONENTS =====================
const AnimNum = ({ value, dur = 1000 }) => {
  const [d, setD] = useState(0);
  useEffect(() => {
    let s = 0;
    const inc = value / (dur / 16);
    const t = setInterval(() => {
      s += inc;
      if (s >= value) { setD(value); clearInterval(t); }
      else setD(Math.floor(s));
    }, 16);
    return () => clearInterval(t);
  }, [value, dur]);
  return <>{d}</>;
};

const SVGConn = ({ count }) => {
  const tw = count * 60, cx = tw / 2;
  return (
    <svg width="100%" height="60" viewBox={`0 0 ${tw} 60`} style={{ overflow: 'visible' }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = i * 60 + 30;
        return (
          <g key={i}>
            <line x1={cx} y1="0" x2={x} y2="55" stroke={SOLID_COLORS[i % 10]} strokeWidth="2" strokeDasharray="4,4" opacity="0.5">
              <animate attributeName="stroke-dashoffset" from="8" to="0" dur="1s" repeatCount="indefinite" />
            </line>
            <circle cx={x} cy="55" r="4" fill={SOLID_COLORS[i % 10]} opacity="0.8">
              <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
      <circle cx={cx} cy="0" r="5" fill="#06b6d4" />
    </svg>
  );
};

const Donut = ({ data, size = 180 }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = size / 2 - 15, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {data.map((item, i) => {
        const p = item.value / total;
        const da = `${c * p} ${c * (1 - p)}`;
        const doff = -c * acc;
        acc += p;
        return <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={item.color} strokeWidth="20" strokeDasharray={da} strokeDashoffset={doff} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition: 'all 1s', cursor: 'pointer' }} opacity="0.85"><animate attributeName="opacity" from="0" to="0.85" dur="1s" fill="freeze" /></circle>;
      })}
      <text className="tcd-donut-num" x={size/2} y={size/2-8} textAnchor="middle" fill="#f1f5f9" fontSize="24" fontWeight="800">{total}</text>
      <text className="tcd-donut-sub" x={size/2} y={size/2+14} textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="500">Total Today</text>
    </svg>
  );
};

const ini = n => n ? n.split(' ').map(w => w[0]).join('') : '';
const aIcon = t => ({ registration: '➕', health: '💚', alert: '⚠️', achievement: '🏆', info: 'ℹ️' }[t] || '📌');
const aClass = t => ({ registration: 'reg', health: 'hlt', alert: 'alt', achievement: 'ach', info: 'hlt' }[t] || 'reg');
const PROFILE_NAV_ITEMS = ['view-profile', 'edit-profile', 'card', 'docs'];

const getStoredUserInfo = () => JSON.parse(localStorage.getItem('userInfo') || '{}');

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

const buildTCProfile = (tcProfile, storedExtraDetails = {}, fallbackId = '') => {
  const merged = { ...storedExtraDetails, ...tcProfile };
  const nameParts = getProfileNameParts(merged);
  const fullName = [nameParts.firstName, nameParts.middleName, nameParts.lastName].filter(Boolean).join(' ').trim();

  return {
    ...merged,
    ...nameParts,
    name: fullName || merged.name || 'Taluka Coordinator',
    id: merged.id || merged.aarogyadootIdNumber || fallbackId,
    mobileNumber: merged.mobileNumber || merged.phone || '',
    phone: merged.phone || merged.mobileNumber || '',
    status: merged.status || 'Active',
    designation: merged.designation || 'Taluka Coordinator',
    addressLine1: merged.addressLine1 || '',
    addressLine2: merged.addressLine2 || '',
    taluka: merged.taluka || '',
    district: merged.district || '',
    city: merged.city || merged.district || merged.taluka || '',
    state: merged.state || '',
    pinCode: merged.pinCode || '',
    email: merged.email || '',
    aarogyadootIdNumber: merged.aarogyadootIdNumber || fallbackId || merged.id || '',
    added_at: merged.added_at || merged.createdAt || merged.created_at || '',
  };
};


// ===================== MAIN COMPONENT =====================
const TCDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [tc, setTc] = useState(null);
  const [ads, setAds] = useState([]);
  const [acts, setActs] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [createdUsers, setCreatedUsers] = useState([]);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [selAD, setSelAD] = useState(null);
  const [showNotif, setShowNotif] = useState(false);
  const [hovBar, setHovBar] = useState(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('registrationsToday');
  const [sortDir, setSortDir] = useState('desc');
  const [filterSt, setFilterSt] = useState('all');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [profileData, setProfileData] = useState(() => buildTCProfile({}, getStoredUserInfo().extraDetails || {}));
  const [profileDraft, setProfileDraft] = useState(() => buildTCProfile({}, getStoredUserInfo().extraDetails || {}));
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

  // ========== FETCH DATA ==========
  // TODO: Replace mock with your API calls
  useEffect(() => {
    const load = async () => {
      try {
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/API/';
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const tcMemberId = userInfo?.extraDetails?.member_id;

        if (tcMemberId) {
          const dashRes = await axios.post(`${API_BASE}get-tc-dashboard.php`, {
            member_id: tcMemberId,
          });

          console.log('✅ TC dashboard API response:', dashRes.data);

          if (dashRes.data?.status === 'success') {
            const incomingTc = dashRes.data.tc || MOCK_TC;
            setTc(incomingTc);
            setAds(dashRes.data.aarogyadoots || []);
            setActs(dashRes.data.activities || []);
            setNotifs(dashRes.data.notifications || []);
            setCreatedUsers(dashRes.data.createdUsers || []);
            const storedExtra = userInfo?.extraDetails || {};
            const mergedProfile = buildTCProfile(incomingTc, storedExtra, incomingTc?.id);
            setProfileData(mergedProfile);
            setProfileDraft(mergedProfile);
          } else {
            console.warn('❌ TC dashboard API returned non-success:', dashRes.data);
            setTc(MOCK_TC);
            setAds(MOCK_AAROGYADOOTS);
            setActs(MOCK_ACTIVITIES);
            setNotifs(MOCK_NOTIFICATIONS);
            setCreatedUsers([]);
            const mergedProfile = buildTCProfile(MOCK_TC, userInfo?.extraDetails || {}, MOCK_TC.id);
            setProfileData(mergedProfile);
            setProfileDraft(mergedProfile);
          }
        } else {
          console.warn('❌ TC member_id not found in localStorage.userInfo.extraDetails');
          setTc(MOCK_TC);
          setAds(MOCK_AAROGYADOOTS);
          setActs(MOCK_ACTIVITIES);
          setNotifs(MOCK_NOTIFICATIONS);
          setCreatedUsers([]);
          const mergedProfile = buildTCProfile(MOCK_TC, userInfo?.extraDetails || {}, MOCK_TC.id);
          setProfileData(mergedProfile);
          setProfileDraft(mergedProfile);
        }
      } catch (err) {
        console.error(err);
        setTc(MOCK_TC);
        setAds(MOCK_AAROGYADOOTS);
        setActs(MOCK_ACTIVITIES);
        setNotifs(MOCK_NOTIFICATIONS);
        setCreatedUsers([]);
        const mergedProfile = buildTCProfile(MOCK_TC, getStoredUserInfo().extraDetails || {}, MOCK_TC.id);
        setProfileData(mergedProfile);
        setProfileDraft(mergedProfile);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Auto-refresh every 30s
  useEffect(() => {
    if (loading) return;
    const iv = setInterval(() => {
      // Re-fetch here when API ready
    }, 30000);
    return () => clearInterval(iv);
  }, [loading]);

  // ========== COMPUTED ==========
  const stats = useMemo(() => {
    if (!ads.length) return { totalReg: 0, active: 0, inactive: 0, avg: 0, maxReg: 0, targetDone: 0, totalTarget: 0, top: null, attention: [] };
    const totalReg = ads.reduce((s, a) => s + a.registrationsToday, 0);
    const active = ads.filter(a => a.status === 'active').length;
    const targetDone = ads.filter(a => a.registrationsToday >= a.target).length;
    const maxReg = Math.max(...ads.map(a => a.registrationsToday));
    const top = ads.reduce((m, a) => a.registrationsToday > m.registrationsToday ? a : m, ads[0]);
    const attention = ads.filter(a => a.registrationsToday < a.target * 0.25);
    const totalTarget = ads.reduce((s, a) => s + a.target, 0);
    return { totalReg, active, inactive: ads.length - active, avg: (totalReg / ads.length).toFixed(1), maxReg, targetDone, totalTarget, top, attention };
  }, [ads]);

  const filtered = useMemo(() => {
    return ads
      .filter(a => {
        const ms = a.name.toLowerCase().includes(search.toLowerCase()) || a.village.toLowerCase().includes(search.toLowerCase());
        const mf = filterSt === 'all' || a.status === filterSt;
        return ms && mf;
      })
      .sort((a, b) => (sortDir === 'asc' ? 1 : -1) * (a[sortBy] - b[sortBy]));
  }, [ads, search, sortBy, sortDir, filterSt]);

  const donutData = ads.map((a, i) => ({ label: a.name.split(' ')[0], value: a.registrationsToday, color: SOLID_COLORS[i % 10] }));
  const unread = notifs.filter(n => !n.read).length;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const overallProg = stats.totalTarget ? Math.round((stats.totalReg / stats.totalTarget) * 100) : 0;
  const createdUsersCount = createdUsers.length;

  const handleSort = f => { if (sortBy === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(f); setSortDir('desc'); } };
  const getJoinedDate = () => {
    const dateField = profileData.added_at || profileData.createdAt || profileData.created_at;
    if (!dateField) return 'N/A';
    const dt = new Date(dateField);
    if (Number.isNaN(dt.getTime())) return 'N/A';
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const openProfileSection = (section) => {
    setActiveNav(section);
    if (section === 'edit-profile') {
      setProfileDraft(profileData);
    }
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
          taluka: addressDetails.Block || prev.taluka || '',
          district: addressDetails.District || prev.district || '',
          city: addressDetails.District || addressDetails.Block || prev.city || '',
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
    setTc((prev) => ({
      ...(prev || {}),
      name: savedProfile.name || prev?.name,
      phone: savedProfile.mobileNumber || prev?.phone,
      email: savedProfile.email || prev?.email,
      taluka: savedProfile.taluka || prev?.taluka,
      district: savedProfile.district || prev?.district,
      designation: savedProfile.designation || prev?.designation,
      id: savedProfile.aarogyadootIdNumber || prev?.id,
    }));
    setProfileMessage('Profile updated successfully in the TC dashboard.');
    setActiveNav('view-profile');
  };

  const renderProfileContent = () => {
    const panelTitle = {
      'view-profile': 'View Profile',
      'edit-profile': 'Edit Profile',
      card: 'Download Card',
      docs: 'Documents',
    }[activeNav] || 'Profile';

    return (
      <div className="tcd-prof" style={{ animation: 'tSlideUp 0.45s ease both' }}>
        <div className="tcd-prof-head">
          <div>
            <div className="tcd-prof-title">{panelTitle}</div>
            {/* <div className="tcd-prof-sub">TC profile tools stay inside the Taluka Coordinator dashboard theme.</div> */}
          </div>
          <button className="tcd-btn tcd-btn-secondary" onClick={() => setActiveNav('dashboard')}>Back to Dashboard</button>
        </div>

        {/* <div className="tcd-prof-tabs">
          <button className={`tcd-prof-tab ${activeNav === 'view-profile' ? 'is-active' : ''}`} onClick={() => openProfileSection('view-profile')}>View Profile</button>
          <button className={`tcd-prof-tab ${activeNav === 'edit-profile' ? 'is-active' : ''}`} onClick={() => openProfileSection('edit-profile')}>Edit Profile</button>
          <button className={`tcd-prof-tab ${activeNav === 'card' ? 'is-active' : ''}`} onClick={() => openProfileSection('card')}>Download Card</button>
          <button className={`tcd-prof-tab ${activeNav === 'docs' ? 'is-active' : ''}`} onClick={() => openProfileSection('docs')}>Documents</button>
        </div> */}

        <div className="tcd-prof-body">
          {profileMessage && <div className="tcd-inline-note success">{profileMessage}</div>}

          {activeNav === 'view-profile' && (
            <div className="tcd-prof-grid">
              <div className="tcd-prof-panel">
                <div className="tcd-prof-hero">
                  <div className="tcd-prof-av">{ini(profileData.name)}</div>
                  <div>
                    <div className="tcd-prof-name">{profileData.name}</div>
                    <div className="tcd-prof-role">{profileData.designation || 'Taluka Coordinator'}</div>
                    <div className="tcd-prof-pills">
                      <div className="tcd-prof-pill">ID: {profileData.aarogyadootIdNumber || profileData.id || 'N/A'}</div>
                      <div className="tcd-prof-pill">Joined: {getJoinedDate()}</div>
                      <div className="tcd-prof-pill">Status: {profileData.status || 'Active'}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="tcd-prof-panel">
                <div className="tcd-prof-label">Quick Contact</div>
                <div className="tcd-prof-list">
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Mobile Number</div>
                    <div className="tcd-prof-item-v">{profileData.mobileNumber || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Email</div>
                    <div className="tcd-prof-item-v">{profileData.email || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Taluka</div>
                    <div className="tcd-prof-item-v">{profileData.taluka || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">District</div>
                    <div className="tcd-prof-item-v">{profileData.district || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div className="tcd-prof-panel">
                <div className="tcd-prof-label">Address</div>
                <div className="tcd-prof-list">
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Address Line 1</div>
                    <div className="tcd-prof-item-v">{profileData.addressLine1 || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Address Line 2</div>
                    <div className="tcd-prof-item-v">{profileData.addressLine2 || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">City / State</div>
                    <div className="tcd-prof-item-v">{[profileData.city, profileData.state].filter(Boolean).join(', ') || 'N/A'}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">PIN Code</div>
                    <div className="tcd-prof-item-v">{profileData.pinCode || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div className="tcd-prof-panel">
                <div className="tcd-prof-label">Dashboard Snapshot</div>
                <div className="tcd-prof-list">
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Team Size</div>
                    <div className="tcd-prof-item-v">{ads.length}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Active Aarogyadoots</div>
                    <div className="tcd-prof-item-v">{stats.active}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Today&apos;s Registrations</div>
                    <div className="tcd-prof-item-v">{stats.totalReg}</div>
                  </div>
                  <div className="tcd-prof-item">
                    <div className="tcd-prof-item-l">Target Achieved</div>
                    <div className="tcd-prof-item-v">{stats.targetDone}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'edit-profile' && (
            <div className="tcd-edit-wrap">
              {/* <div className="tcd-inline-note info">This is the same profile-edit flow for TC users, now kept inside the TC dashboard instead of sending them to the member dashboard.</div> */}
              <div className="tcd-edit-sec">
                <div className="tcd-edit-title">Personal Information</div>
                <div className="tcd-edit-grid">
                  <div className="tcd-edit-field">
                    <label>First Name</label>
                    <input type="text" name="firstName" value={profileDraft.firstName || ''} onChange={handleProfileDraftChange} placeholder="Enter first name" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>Last Name</label>
                    <input type="text" name="lastName" value={profileDraft.lastName || ''} onChange={handleProfileDraftChange} placeholder="Enter last name" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>Email</label>
                    <input type="email" name="email" value={profileDraft.email || ''} onChange={handleProfileDraftChange} placeholder="Enter email" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>Mobile Number</label>
                    <input type="tel" name="mobileNumber" value={profileDraft.mobileNumber || ''} onChange={handleProfileDraftChange} placeholder="Enter mobile number" />
                  </div>
                </div>
              </div>

              <div className="tcd-edit-sec">
                <div className="tcd-edit-title">Address Information</div>
                <div className="tcd-edit-grid">
                  <div className="tcd-edit-field full">
                    <label>Address Line 1</label>
                    <input type="text" name="addressLine1" value={profileDraft.addressLine1 || ''} onChange={handleProfileDraftChange} placeholder="Enter street address" />
                  </div>
                  <div className="tcd-edit-field full">
                    <label>Address Line 2 (Village/Town)</label>
                    <input type="text" name="addressLine2" value={profileDraft.addressLine2 || ''} onChange={handleProfileDraftChange} placeholder="Enter village or town name" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>Taluka</label>
                    <input type="text" name="taluka" value={profileDraft.taluka || ''} onChange={handleProfileDraftChange} placeholder="Enter taluka" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>District</label>
                    <input type="text" name="district" value={profileDraft.district || ''} onChange={handleProfileDraftChange} placeholder="Enter district" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>City</label>
                    <input type="text" name="city" value={profileDraft.city || ''} onChange={handleProfileDraftChange} placeholder="Enter city" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>State</label>
                    <input type="text" name="state" value={profileDraft.state || ''} onChange={handleProfileDraftChange} placeholder="Enter state" />
                  </div>
                  <div className="tcd-edit-field">
                    <label>PIN Code</label>
                    <input type="text" name="pinCode" value={profileDraft.pinCode || ''} onChange={handleProfileDraftChange} placeholder="Enter PIN code" />
                    {loadingAddress && <div className="tcd-edit-help">Updating city, district, and state from PIN code...</div>}
                  </div>
                </div>
              </div>

              <div className="tcd-edit-actions">
                <button className="tcd-btn tcd-btn-secondary" onClick={() => { setProfileDraft(profileData); setActiveNav('view-profile'); setProfileMessage(''); }}>Cancel</button>
                <button className="tcd-btn tcd-btn-primary" onClick={handleSaveProfile}>Save Changes</button>
              </div>
            </div>
          )}

          {activeNav === 'card' && <MemberCard member={profileData} userInfo={getStoredUserInfo()} />}

          {activeNav === 'docs' && (
            <div>
              <p className="tcd-empty-copy" style={{ marginBottom: 20 }}>
Note: Downloads Our Documents and follow the user manual for registration and creating users.

              </p>
              <div className="tcd-docs">
                <button className="tcd-doc-btn" onClick={() => window.open('API/uploads/docs/All_Documents.pdf', '_blank')}>📄 Our Documents</button>
                <button className="tcd-doc-btn" onClick={() => window.open('API/uploads/docs/UserManual.pdf', '_blank')}>📘 User Manual</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ========== LOADING ==========
  if (loading) return (
    <div className="tcd tcd--light">
      <style>{CSS}</style>
      <div className="tcd-orb tcd-orb1" /><div className="tcd-orb tcd-orb2" />
      <div className="tcd-load"><div className="tcd-spinner" /><div style={{ fontSize: 14, color: '#64748b' }}>Loading Dashboard...</div></div>
    </div>
  );

  // ========== MAIN RENDER ==========
  return (
    <div className="tcd tcd--light">
      <style>{CSS}</style>
      <div className="tcd-orb tcd-orb1" /><div className="tcd-orb tcd-orb2" /><div className="tcd-orb tcd-orb3" />

      {/* ===== SIDEBAR ===== */}
<aside className="tcd-sb">
  <div className="tcd-sb-logo">
          <div className="tcd-sb-icon">A</div>
    
    <div>
      <div className="tcd-sb-title">Aarogyadoot</div>
      <div className="tcd-sb-sub">Management Portal</div>
    </div>
  </div>
  <div className="tcd-pc">
          <div className="tcd-pc-glow" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="tcd-pc-av">{ini(tc?.name)}</div>
            <div className="tcd-pc-name">{tc?.name}</div>
            <div className="tcd-pc-desg">{tc?.designation}</div>
            <div className="tcd-pc-loc">📍 {tc?.taluka}, {tc?.district}</div>
            <div className="tcd-pc-meta">
              <div className="tcd-pc-mi"><div className="tcd-pc-mv">{ads.length}</div><div className="tcd-pc-ml">Team</div></div>
              <div className="tcd-pc-mi"><div className="tcd-pc-mv">{stats.active}</div><div className="tcd-pc-ml">Active</div></div>
              <div className="tcd-pc-mi"><div className="tcd-pc-mv" style={{ color: '#34d399' }}>{stats.targetDone}</div><div className="tcd-pc-ml">On Target</div></div>
            </div>
          </div>
        </div>

  {/* ===== MAIN MENU (Only required tabs) ===== */}
  <div style={{ marginBottom: 8 }}>
    <div className="tcd-nl">Menu</div>

    {/* Dashboard */}
    <div className={`tcd-ni ${activeNav === 'dashboard' ? 'tcd-ni-act' : ''}`} onClick={() => setActiveNav('dashboard')}>
      <span>📊</span>
      <span>Dashboard</span>
    </div>

    {/* View Profile */}
    <div className={`tcd-ni ${activeNav === 'view-profile' ? 'tcd-ni-act' : ''}`} onClick={() => openProfileSection('view-profile')}>
      <span>👤</span>
      <span>View Profile</span>
    </div>

    {/* Edit Profile */}
    <div className={`tcd-ni ${activeNav === 'edit-profile' ? 'tcd-ni-act' : ''}`} onClick={() => openProfileSection('edit-profile')}>
      <span>✏️</span>
      <span>Edit Profile</span>
    </div>

    {/* Download Card */}
    <div className={`tcd-ni ${activeNav === 'card' ? 'tcd-ni-act' : ''}`} onClick={() => openProfileSection('card')}>
      <span>🎫</span>
      <span>Download Card</span>
    </div>

    {/* Documents */}
    <div className={`tcd-ni ${activeNav === 'docs' ? 'tcd-ni-act' : ''}`} onClick={() => openProfileSection('docs')}>
      <span>📄</span>
      <span>Documents</span>
    </div>

    {/* Logout */}
    <div className="tcd-ni" onClick={handleLogout}>
      <span>🚪</span>
      <span>Logout</span>
    </div>
  </div>
</aside>
      {/* ===== MAIN ===== */}
      <main className="tcd-main">
        {/* HEADER */}
        <div className="tcd-hdr">
          <div>
            <div className="tcd-hdr-t">Welcome, {tc?.name?.split(' ')[0]}! 👋</div>
            <div className="tcd-hdr-st">
              <span className="tcd-live" />
              <span>{dateStr} • {timeStr}</span>
              <span style={{ color: '#475569' }}>|</span>
              <span>TC ID: {tc?.id}</span>
            </div>
          </div>
          <div className="tcd-hdr-r">
            <div className="tcd-dbtn" onClick={handleBackToMember}>← Back</div>
            <div className="tcd-dbtn">📅 Today <span style={{ color: '#64748b', fontSize: 12 }}>▼</span></div>
            <div className="tcd-nbtn" onClick={() => setShowNotif(true)}>🔔{unread > 0 && <div className="tcd-ndot" />}</div>
            <div className="tcd-av">{ini(tc?.name)}</div>
          </div>
        </div>

        {PROFILE_NAV_ITEMS.includes(activeNav) ? renderProfileContent() : (
        <>
        {/* SUMMARY CARDS */}
        <div className="tcd-sg">
          {[
            { icon: '👥', label: 'Total Aarogyadoots', value: ads.length, grad: 'linear-gradient(135deg,#06b6d4,#0891b2)', glow: '#06b6d4', border: 'rgba(6,182,212,0.2)', trend: '+2 this month', up: true },
            { icon: '📝', label: "Today's Registrations", value: stats.totalReg, grad: 'linear-gradient(135deg,#3b82f6,#2563eb)', glow: '#3b82f6', border: 'rgba(59,130,246,0.2)', trend: '+12% vs yesterday', up: true },
            { icon: '✅', label: 'Active Now', value: stats.active, grad: 'linear-gradient(135deg,#10b981,#059669)', glow: '#10b981', border: 'rgba(16,185,129,0.2)', trend: `${stats.inactive} inactive`, up: false },
            { icon: '🎯', label: 'Target Achieved', value: stats.targetDone, grad: 'linear-gradient(135deg,#f59e0b,#d97706)', glow: '#f59e0b', border: 'rgba(245,158,11,0.2)', trend: `${ads.length - stats.targetDone} pending`, up: stats.targetDone > ads.length / 2 },
          ].map((c, idx) => (
            <div key={idx} className="tcd-sc" style={{ border: `1px solid ${c.border}`, animation: `tSlideUp 0.5s ease ${idx * 100}ms both` }}>
              <div className="tcd-sc-glow" style={{ background: c.glow }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div className="tcd-sc-ico" style={{ background: c.grad, boxShadow: `0 4px 15px ${c.glow}40` }}>{c.icon}</div>
                <div className="tcd-sc-val"><AnimNum value={c.value} /></div>
                <div className="tcd-sc-lbl">{c.label}</div>
                <div className={`tcd-sc-tr ${c.up ? 'tcd-tr-up' : 'tcd-tr-dn'}`}>{c.up ? '↑' : '↓'} {c.trend}</div>
              </div>
            </div>
          ))}
        </div>

        {/* HIERARCHY CHART */}
        <div className="tcd-sec" style={{ animation: 'tSlideUp 0.5s ease 0.4s both' }}>
          <div className="tcd-sec-t"><span>📊</span>TC Daily Follow-Up — Aarogyadoot Daily Registration Summary</div>
          <div className="tcd-sec-st">Real-time registration data from all {ads.length} aarogyadoots under {tc?.name}</div>
          <div className="tcd-hier">
            <div className="tcd-tcn">
              <div className="tcd-tcn-l">Taluka Coordinator</div>
              <div className="tcd-tcn-v"><AnimNum value={stats.totalReg} /></div>
              <div className="tcd-tcn-n">{tc?.name}</div>
            </div>
            <div className="tcd-conn"><SVGConn count={ads.length} /></div>
            <div className="tcd-bars">
              {ads.map((ad, idx) => {
                const bh = Math.max((ad.registrationsToday / (stats.maxReg || 1)) * 140, 20);
                const isH = hovBar === idx;
                return (
                  <div key={ad.id} className="tcd-bw" onMouseEnter={() => setHovBar(idx)} onMouseLeave={() => setHovBar(null)} onClick={() => setSelAD(ad)}>
                    {isH && (
                      <div className="tcd-btt">
                        <div className="tcd-btt-n">{ad.name}</div>
                        <div className="tcd-btt-r">📍 {ad.village}</div>
                        <div className="tcd-btt-r">Today: <span style={{ color: '#06b6d4', fontWeight: 600 }}>{ad.registrationsToday}</span></div>
                        <div className="tcd-btt-r">Total: <span className="tcd-btt-total-val">{ad.totalRegistrations}</span></div>
                        <div className="tcd-btt-r">Target: {ad.registrationsToday >= ad.target ? <span style={{ color: '#34d399' }}>✓ Achieved</span> : <span style={{ color: '#fbbf24' }}>{ad.target - ad.registrationsToday} remaining</span>}</div>
                      </div>
                    )}
                    <div className="tcd-bval">{ad.registrationsToday}</div>
                    <div className="tcd-bar" style={{ height: bh, background: BAR_GRADIENTS[idx % 10], animation: `tGrow 0.8s ease ${0.5 + idx * 0.08}s both` }}>
                      <div className="tcd-bshim" />
                      {ad.registrationsToday >= ad.target && <div className="tcd-bstar">⭐</div>}
                    </div>
                    <div className="tcd-blbl">{ad.name.split(' ')[0]}</div>
                  </div>
                );
              })}
            </div>
            <div className="tcd-total"><b>{stats.totalReg}</b> Total Daily Registrations by {ads.length} Aarogyadoots</div>
          </div>
        </div>

        {/* TWO COLUMN: Performance + Activity */}
        <div className="tcd-2col">
          {/* Performance */}
          <div className="tcd-sec" style={{ animation: 'tSlideUp 0.5s ease 0.6s both', padding: 24 }}>
            <div className="tcd-sec-t"><span>🎯</span>Registration Distribution</div>
            <div className="tcd-sec-st">Individual contribution of each Aarogyadoot</div>
            <div className="tcd-donut">
              <Donut data={donutData} />
              <div className="tcd-dleg">
                {ads.slice(0, 6).map((ad, i) => (
                  <div key={i} className="tcd-dli">
                    <div className="tcd-ddot" style={{ background: SOLID_COLORS[i] }} />
                    <span className="tcd-dli-label">{ad.name.split(' ')[0]}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 700, color: SOLID_COLORS[i] }}>{ad.registrationsToday}</span>
                  </div>
                ))}
                {ads.length > 6 && <div style={{ fontSize: 11, color: '#64748b' }}>+{ads.length - 6} more...</div>}
              </div>
            </div>
            <div className="tcd-pp">
              <div className="tcd-pp-hd"><span className="tcd-pp-lb">Overall Target Progress</span><span className="tcd-pp-pc">{overallProg}%</span></div>
              <div className="tcd-pbar"><div className="tcd-pfill" style={{ width: `${Math.min(overallProg, 100)}%`, background: 'linear-gradient(90deg,#06b6d4,#3b82f6)' }} /></div>
              <div className="tcd-pp-ft"><span>{stats.totalReg} done</span><span>{stats.totalTarget} target</span></div>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="tcd-sec" style={{ animation: 'tSlideUp 0.5s ease 0.7s both', padding: 24 }}>
            <div className="tcd-sec-t" style={{ marginBottom: 16 }}>
              <span>⚡</span>Live Activity Feed
              <span className="tcd-afeed-hd"><span className="tcd-afeed-dot" /> Live</span>
            </div>
            <div className="tcd-afeed-list">
              {acts.map((a, idx) => (
                <div key={a.id} className="tcd-ai" style={{ animation: `tSlideUp 0.4s ease ${0.8 + idx * 0.05}s both` }}>
                  <div className={`tcd-aico tcd-aico-${aClass(a.type)}`}>{aIcon(a.type)}</div>
                  <div style={{ flex: 1 }}>
                    <div className="tcd-atxt"><b>{a.aarogyadoot}</b> {a.action}{a.user !== '-' && <> — <span className="hl">{a.user}</span></>}</div>
                    <div className="tcd-atime">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AAROGYADOOT TABLE */}
        <div className="tcd-tbl-sec" style={{ animation: 'tSlideUp 0.5s ease 0.8s both' }}>
          <div className="tcd-tbl-hd">
            <div>
              <div className="tcd-sec-t"><span>👥</span>Aarogyadoot Management</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>Manage and monitor all aarogyadoots under your supervision</div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div className="tcd-srch">
                <span style={{ color: '#64748b', fontSize: 14 }}>🔍</span>
                <input placeholder="Search by name or village..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <button className="tcd-fbtn" onClick={() => setFilterSt(f => f === 'all' ? 'active' : f === 'active' ? 'inactive' : 'all')}>
                🔽 {filterSt === 'all' ? 'All' : filterSt === 'active' ? 'Active' : 'Inactive'}
              </button>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tcd-tbl">
              <thead>
                <tr>
                  <th>#</th><th>Aarogyadoot</th><th>Village</th>
                  <th className="sort" onClick={() => handleSort('registrationsToday')}>Today {sortBy === 'registrationsToday' ? (sortDir === 'desc' ? '↓' : '↑') : ''}</th>
                  <th className="sort" onClick={() => handleSort('totalRegistrations')}>Total {sortBy === 'totalRegistrations' ? (sortDir === 'desc' ? '↓' : '↑') : ''}</th>
                  <th>Progress</th><th>Status</th><th>Streak</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ad, idx) => {
                  const prog = (ad.registrationsToday / ad.target) * 100;
                  const ci = ads.findIndex(a => a.id === ad.id);
                  const regCls = ad.registrationsToday >= ad.target ? '#34d399' : ad.registrationsToday >= ad.target * 0.5 ? '#fbbf24' : '#f87171';
                  const progBg = prog >= 100 ? 'linear-gradient(90deg,#34d399,#10b981)' : prog >= 50 ? 'linear-gradient(90deg,#fbbf24,#f59e0b)' : 'linear-gradient(90deg,#f87171,#ef4444)';
                  return (
                    <tr key={ad.id}>
                      <td><span className="tcd-rnum" style={{ background: `${SOLID_COLORS[ci % 10]}15`, color: SOLID_COLORS[ci % 10] }}>{idx + 1}</span></td>
                      <td>
                        <div className="tcd-ucell">
                          <div className="tcd-uav" style={{ background: BAR_GRADIENTS[ci % 10] }}>{ini(ad.name)}</div>
                          <div><div className="tcd-uname">{ad.name}</div><div className="tcd-umeta">{ad.id} • {ad.phone}</div></div>
                        </div>
                      </td>
                      <td>📍 {ad.village}</td>
                      <td>
                        <span style={{ fontWeight: 800, fontSize: 16, color: regCls }}>{ad.registrationsToday}</span>
                        <span style={{ color: '#64748b', fontSize: 12 }}> / {ad.target}</span>
                      </td>
                      <td className="tcd-td-strong">{ad.totalRegistrations}</td>
                      <td>
                        <div className="tcd-pcell">
                          <div className="tcd-pbar tcd-pbar-sm"><div className="tcd-pfill" style={{ width: `${Math.min(prog, 100)}%`, background: progBg }} /></div>
                          <span className="tcd-ptxt">{Math.round(prog)}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`tcd-sbdg tcd-sbdg-${ad.status === 'active' ? 'a' : 'i'}`}>
                          <span className={`tcd-sdot tcd-sdot-${ad.status === 'active' ? 'a' : 'i'}`} />
                          {ad.status}
                        </span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, fontSize: 13, color: ad.streak >= 10 ? '#fbbf24' : ad.streak >= 5 ? '#34d399' : '#94a3b8' }}>
                          {ad.streak >= 10 ? '🔥' : ad.streak >= 5 ? '⚡' : ''}{ad.streak}d
                        </span>
                      </td>
                      <td>
                        <span className="tcd-abtn" onClick={e => { e.stopPropagation(); setSelAD(ad); }} title="View">👁️</span>
                        <span className="tcd-abtn" title="Message">💬</span>
                        <span className="tcd-abtn" title="Call">📞</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#64748b', fontSize: 14 }}>No aarogyadoots found matching your criteria</div>}
        </div>

        {/* QUICK STATS */}
        <div className="tcd-qs" style={{ animation: 'tSlideUp 0.5s ease 1s both' }}>
          {[
            { label: 'Average Registrations', value: stats.avg, icon: '📊', border: 'rgba(6,182,212,0.2)', bg: 'rgba(6,182,212,0.1)', isText: false },
            { label: 'Top Performer Today', value: stats.top?.name || 'N/A', icon: '🏆', border: 'rgba(251,191,36,0.2)', bg: 'rgba(251,191,36,0.1)', isText: true },
            { label: 'Needs Attention', value: stats.attention?.length || 0, icon: '⚠️', border: 'rgba(248,113,113,0.2)', bg: 'rgba(248,113,113,0.1)', isText: false },
          ].map((s, i) => (
            <div key={i} className="tcd-qsi" style={{ border: `1px solid ${s.border}` }}>
              <div className="tcd-qsi-ico" style={{ background: s.bg, border: `1px solid ${s.border}` }}>{s.icon}</div>
              <div>
                <div className="tcd-qsi-v" style={{ fontSize: s.isText ? 15 : 22 }}>{s.value}</div>
                <div className="tcd-qsi-l">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="tcd-tbl-sec" style={{ animation: 'tSlideUp 0.5s ease 1.1s both' }}>
          <div className="tcd-tbl-hd">
            <div>
              <div className="tcd-sec-t"><span>🧾</span>Users Created Under This TC</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>
                Showing users created directly using TC ID <strong>{tc?.id || 'N/A'}</strong>
              </div>
            </div>
            <div className="tcd-total" style={{ marginTop: 0 }}>
              <b>{createdUsersCount}</b> Total Users
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tcd-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Aarogyadoot</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {createdUsers.map((user, idx) => (
                  <tr key={user.id || `${user.aarogyadootUserId}-${idx}`}>
                    <td>
                      <span className="tcd-rnum" style={{ background: `${SOLID_COLORS[idx % 10]}15`, color: SOLID_COLORS[idx % 10] }}>
                        {idx + 1}
                      </span>
                    </td>
                    <td>
                      <div className="tcd-ucell">
                        <div className="tcd-uav" style={{ background: BAR_GRADIENTS[idx % 10] }}>{ini(user.name)}</div>
                        <div>
                          <div className="tcd-uname">{user.name || 'Unnamed User'}</div>
                          <div className="tcd-user-meta">
                            <span className="tcd-user-chip">{user.aarogyadootUserId || `USER-${user.id}`}</span>
                            <span className="tcd-user-chip">ID {user.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="tcd-uname" style={{ fontSize: 12 }}>{user.aarogyadootName || 'N/A'}</div>
                      <div className="tcd-umeta">{user.aarogyadootMemberId || 'No Aarogyadoot ID'}</div>
                    </td>
                    <td>
                      <div className="tcd-uname" style={{ fontSize: 12 }}>{user.mobile || 'N/A'}</div>
                      <div className="tcd-umeta">{user.email || 'No email'}</div>
                    </td>
                    <td>
                      <div className="tcd-user-loc">{user.location || 'Location not available'}</div>
                    </td>
                    <td>
                      <div className="tcd-user-created">
                        <span className="tcd-user-created-main">{user.createdAtLabel || 'N/A'}</span>
                        <span className="tcd-user-created-sub">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No date'}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {createdUsersCount === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#64748b', fontSize: 14 }}>
              No users have been created under this TC yet.
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="tcd-ft">
          <div>Aarogya Management Portal • Taluka Coordinator Dashboard</div>
          <div style={{ marginTop: 4, color: '#334155' }}>Showing data for <span className="hl">{tc?.taluka}</span> Taluka, <span className="hl">{tc?.district}</span> District</div>
        </div>
        </>
        )}
      </main>

      {/* ===== MODAL ===== */}
      {selAD && (
        <div className="tcd-modal-bg" onClick={() => setSelAD(null)}>
          <div className="tcd-modal" onClick={e => e.stopPropagation()}>
            <button className="tcd-modal-x" onClick={() => setSelAD(null)}>✕</button>
            <div className="tcd-modal-av" style={{ background: BAR_GRADIENTS[ads.findIndex(a => a.id === selAD.id) % 10] }}>{ini(selAD.name)}</div>
            <div className="tcd-modal-nm">{selAD.name}</div>
            <div className="tcd-modal-id">{selAD.id} • Aarogyadoot</div>
            <div className="tcd-modal-st">
              <span className={`tcd-sbdg tcd-sbdg-${selAD.status === 'active' ? 'a' : 'i'}`}>
                <span className={`tcd-sdot tcd-sdot-${selAD.status === 'active' ? 'a' : 'i'}`} />{selAD.status}
              </span>
            </div>
            <div className="tcd-modal-grid">
              {[
                { l: "Today's Registrations", v: selAD.registrationsToday, i: '📝' },
                { l: 'Total Registrations', v: selAD.totalRegistrations, i: '📊' },
                { l: 'Daily Target', v: selAD.target, i: '🎯' },
                { l: 'Streak', v: `${selAD.streak} days`, i: '🔥' },
              ].map((s, i) => (
                <div key={i} className="tcd-modal-sc">
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{s.i}</div>
                  <div className="tcd-modal-sv">{s.v}</div>
                  <div className="tcd-modal-sl">{s.l}</div>
                </div>
              ))}
            </div>
            <div className="tcd-modal-grid" style={{ margin: '0 0 24px' }}>
              <div className="tcd-modal-info"><span>📍</span><div><div className="tcd-modal-il">Village</div><div className="tcd-modal-iv">{selAD.village}</div></div></div>
              <div className="tcd-modal-info"><span>📞</span><div><div className="tcd-modal-il">Phone</div><div className="tcd-modal-iv">{selAD.phone}</div></div></div>
            </div>
            <div className="tcd-pp" style={{ marginBottom: 20 }}>
              <div className="tcd-pp-hd">
                <span className="tcd-pp-lb">Target Progress</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: selAD.registrationsToday >= selAD.target ? '#34d399' : '#fbbf24' }}>
                  {Math.round((selAD.registrationsToday / selAD.target) * 100)}%
                </span>
              </div>
              <div className="tcd-pbar" style={{ height: 10 }}>
                <div className="tcd-pfill" style={{
                  width: `${Math.min((selAD.registrationsToday / selAD.target) * 100, 100)}%`,
                  background: selAD.registrationsToday >= selAD.target ? 'linear-gradient(90deg,#34d399,#10b981)' : 'linear-gradient(90deg,#fbbf24,#f59e0b)',
                }} />
              </div>
            </div>
            <div className="tcd-modal-acts">
              <button className="tcd-mbtn tcd-mbtn-o">💬 Send Message</button>
              <button className="tcd-mbtn tcd-mbtn-p">📞 Call Now</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== NOTIFICATIONS ===== */}
      {showNotif && (
        <>
          <div className="tcd-notif-bk" onClick={() => setShowNotif(false)} />
          <div className="tcd-notif">
            <div className="tcd-notif-hd">
              <div className="tcd-notif-t">Notifications</div>
              <button className="tcd-modal-x" onClick={() => setShowNotif(false)}>✕</button>
            </div>
            {notifs.map(n => (
              <div key={n.id} className="tcd-nc" style={{ opacity: n.read ? 0.6 : 1 }} onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}>
                <div className="tcd-nc-ct">
                  <div className={`tcd-aico tcd-aico-${aClass(n.type)}`}>{aIcon(n.type)}</div>
                  <div>
                    <div className="tcd-nc-t">{n.title}</div>
                    <div className="tcd-nc-d">{n.desc}</div>
                    <div className="tcd-nc-tm">{n.time}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showLogoutConfirm && (
        <div className="tcd-modal-bg" onClick={() => setShowLogoutConfirm(false)}>
          <div className="tcd-modal tcd-logout-modal" onClick={e => e.stopPropagation()}>
            <button className="tcd-modal-x" onClick={() => setShowLogoutConfirm(false)}>✕</button>
            <div className="tcd-logout-top">
              <div className="tcd-logout-chip">↗</div>
              <div className="tcd-logout-title">Confirm Logout</div>
              <div className="tcd-logout-sub">Leave the Taluka Coordinator dashboard with a clean, intentional sign out.</div>
            </div>
            <div className="tcd-logout-body">
              <div className="tcd-logout-copy">
                Are you sure you want to logout from your account? You will need to sign in again to access the TC dashboard and profile tools.
              </div>
              <div className="tcd-logout-actions">
                <button className="tcd-btn tcd-btn-ghost" onClick={() => setShowLogoutConfirm(false)}>Stay Here</button>
                <button className="tcd-btn tcd-btn-danger" onClick={confirmLogout}>Yes, Logout</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TCDashboard;
