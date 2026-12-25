// src/pages/AMDashboard.jsx
// Single file AM Dashboard - Area Manager manages all DCs under them

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import MemberCard from './MemberCard';

// ===================== CONSTANTS =====================
const BAR_GRADIENTS = [
 'linear-gradient(180deg, #34d399, #10b981)', 'linear-gradient(180deg, #60a5fa, #3b82f6)',
 'linear-gradient(180deg, #fbbf24, #f59e0b)', 'linear-gradient(180deg, #f472b6, #ec4899)',
 'linear-gradient(180deg, #a78bfa, #8b5cf6)', 'linear-gradient(180deg, #38bdf8, #0ea5e9)',
 'linear-gradient(180deg, #fb923c, #f97316)', 'linear-gradient(180deg, #2dd4bf, #14b8a6)',
 'linear-gradient(180deg, #f87171, #ef4444)',
];
const SOLID_COLORS = ['#10b981','#3b82f6','#f59e0b','#ec4899','#8b5cf6','#0ea5e9','#f97316','#14b8a6','#ef4444'];

// ===================== CSS =====================
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

.amd{font-family:'Inter','Segoe UI',-apple-system,sans-serif;background:linear-gradient(135deg,#021a0f 0%,#0a2618 25%,#061c12 50%,#0d1f17 75%,#021a0f 100%);min-height:100vh;color:#e2e8f0;display:flex;position:relative;overflow:hidden}
.amd *{box-sizing:border-box;margin:0;padding:0}
.amd ::-webkit-scrollbar{width:6px}
.amd ::-webkit-scrollbar-track{background:rgba(2,26,15,0.5)}
.amd ::-webkit-scrollbar-thumb{background:rgba(52,211,153,0.2);border-radius:3px}

@keyframes aFloat{0%{transform:translate(0,0) scale(1)}100%{transform:translate(25px,-25px) scale(1.08)}}
@keyframes aFade{from{opacity:0}to{opacity:1}}
@keyframes aSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes aSlideL{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
@keyframes aSlideR{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes aPulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes aGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes aShimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes aSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes aGlow{0%,100%{box-shadow:0 0 8px rgba(16,185,129,0.3)}50%{box-shadow:0 0 28px rgba(16,185,129,0.6)}}
@keyframes aRipple{0%{box-shadow:0 0 0 0 rgba(16,185,129,0.3)}100%{box-shadow:0 0 0 20px rgba(16,185,129,0)}}

.amd-orb{position:fixed;border-radius:50%;filter:blur(100px);opacity:0.08;pointer-events:none;z-index:0}
.amd-orb1{top:5%;left:10%;width:400px;height:400px;background:#10b981;animation:aFloat 12s ease-in-out infinite alternate}
.amd-orb2{top:50%;left:60%;width:450px;height:450px;background:#059669;animation:aFloat 15s ease-in-out infinite alternate}
.amd-orb3{top:70%;left:25%;width:300px;height:300px;background:#34d399;animation:aFloat 18s ease-in-out infinite alternate}
.amd-orb4{top:15%;right:10%;width:250px;height:250px;background:#6ee7b7;animation:aFloat 13s ease-in-out infinite alternate}

.amd-load{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;width:100%;gap:20px}
.amd-spinner{width:54px;height:54px;border:4px solid rgba(16,185,129,0.2);border-top-color:#10b981;border-radius:50%;animation:aSpin 0.8s linear infinite}

/* SIDEBAR */
.amd-sb{width:300px;min-height:100vh;background:rgba(2,26,15,0.88);backdrop-filter:blur(28px);border-right:1px solid rgba(16,185,129,0.1);padding:24px 16px;display:flex;flex-direction:column;position:sticky;top:0;z-index:10;animation:aSlideL 0.6s ease}
.amd-sb-logo{display:flex;align-items:center;gap:12px;padding:0 8px 24px;border-bottom:1px solid rgba(16,185,129,0.1);margin-bottom:24px}
.amd-sb-icon{width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;color:#fff;box-shadow:0 6px 22px rgba(16,185,129,0.35)}
.amd-sb-title{font-size:19px;font-weight:900;background:linear-gradient(135deg,#34d399,#10b981);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.amd-sb-sub{font-size:10px;color:#64748b;font-weight:600;letter-spacing:1px;text-transform:uppercase}

.amd-pc{background:linear-gradient(135deg,rgba(16,185,129,0.08),rgba(5,150,105,0.06));border:1px solid rgba(16,185,129,0.15);border-radius:20px;padding:22px;margin-bottom:24px;position:relative;overflow:hidden}
.amd-pc-glow{position:absolute;top:-50%;right:-50%;width:100%;height:100%;background:radial-gradient(circle,rgba(16,185,129,0.12),transparent);pointer-events:none}
.amd-pc-av{width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#fff;margin-bottom:14px;box-shadow:0 8px 24px rgba(16,185,129,0.3);animation:aRipple 3s infinite}
.amd-pc-name{font-size:17px;font-weight:800;color:#f1f5f9;margin-bottom:4px}
.amd-pc-desg{font-size:11px;color:#34d399;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
.amd-pc-loc{font-size:12px;color:#94a3b8;display:flex;align-items:center;gap:4px}
.amd-pc-meta{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:16px}
.amd-pc-mi{background:rgba(2,26,15,0.6);border-radius:12px;padding:10px 4px;text-align:center;border:1px solid rgba(16,185,129,0.06)}
.amd-pc-mv{font-size:16px;font-weight:800;color:#f1f5f9}
.amd-pc-ml{font-size:8px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-top:2px}

.amd-nl{font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1.5px;padding:0 12px;margin-bottom:8px}
.amd-ni{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:12px;cursor:pointer;font-size:13px;font-weight:500;color:#94a3b8;border:1px solid transparent;transition:all 0.3s;margin-bottom:2px;user-select:none}
.amd-ni:hover{background:rgba(16,185,129,0.06);color:#e2e8f0}
.amd-ni-act{font-weight:600;color:#f1f5f9;background:linear-gradient(135deg,rgba(16,185,129,0.1),rgba(5,150,105,0.08));border-color:rgba(16,185,129,0.18)}
.amd-badge{margin-left:auto;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px}
.amd-sb-ft{margin-top:auto;padding:16px 8px;border-top:1px solid rgba(16,185,129,0.08);text-align:center}

/* MAIN */
.amd-main{flex:1;padding:24px 32px;overflow-y:auto;position:relative;z-index:1;animation:aSlideR 0.6s ease}

.amd-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;flex-wrap:wrap;gap:14px}
.amd-hdr-t{font-size:28px;font-weight:900;color:#f1f5f9;letter-spacing:-0.5px}
.amd-hdr-st{font-size:13px;color:#64748b;margin-top:4px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.amd-live{display:inline-block;width:9px;height:9px;border-radius:50%;background:#34d399;animation:aPulse 2s infinite;box-shadow:0 0 8px rgba(52,211,153,0.5)}
.amd-hdr-r{display:flex;align-items:center;gap:12px}
.amd-dbtn{display:flex;align-items:center;gap:8px;background:rgba(2,26,15,0.8);border:1px solid rgba(16,185,129,0.12);border-radius:12px;padding:9px 16px;color:#e2e8f0;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.3s}
.amd-dbtn:hover{border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.05)}
.amd-nbtn{width:42px;height:42px;border-radius:12px;background:rgba(2,26,15,0.8);border:1px solid rgba(16,185,129,0.12);display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:all 0.3s;font-size:18px}
.amd-nbtn:hover{background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.3)}
.amd-ndot{position:absolute;top:7px;right:7px;width:10px;height:10px;border-radius:50%;background:#ef4444;border:2px solid #021a0f}
.amd-av{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;color:#fff;cursor:pointer;transition:all 0.3s}
.amd-av:hover{transform:scale(1.06);box-shadow:0 4px 18px rgba(16,185,129,0.35)}

/* SUMMARY */
.amd-sg{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-bottom:28px}
.amd-sc{background:rgba(10,38,24,0.5);backdrop-filter:blur(10px);border-radius:18px;padding:18px;position:relative;overflow:hidden;cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1)}
.amd-sc:hover{transform:translateY(-5px);box-shadow:0 16px 48px rgba(0,0,0,0.35)}
.amd-sc-glow{position:absolute;top:-10px;right:-10px;width:90px;height:90px;opacity:0.12;pointer-events:none;border-radius:50%;filter:blur(22px)}
.amd-sc-ico{width:55px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:19px;margin-bottom:12px}
.amd-sc-val{font-size:26px;font-weight:900;color:#f1f5f9;line-height:1}
.amd-sc-lbl{font-size:10px;color:#94a3b8;margin-top:5px;font-weight:500}
.amd-sc-tr{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;padding:2px 7px;border-radius:99px;margin-top:7px}
.amd-tr-up{color:#34d399;background:rgba(52,211,153,0.1)}
.amd-tr-dn{color:#f87171;background:rgba(248,113,113,0.1)}

/* SECTION */
.amd-sec{background:rgba(10,38,24,0.45);backdrop-filter:blur(10px);border:1px solid rgba(16,185,129,0.08);border-radius:22px;padding:28px;margin-bottom:28px;position:relative;overflow:hidden}
.amd-sec-t{font-size:18px;font-weight:800;color:#f1f5f9;margin-bottom:4px;display:flex;align-items:center;gap:10px}
.amd-sec-st{font-size:13px;color:#64748b;margin-bottom:24px}

/* HIERARCHY */
.amd-hier{display:flex;flex-direction:column;align-items:center;padding:20px 0}
.amd-amn{background:linear-gradient(135deg,#10b981,#059669);border-radius:20px;padding:20px 40px;text-align:center;position:relative;box-shadow:0 12px 48px rgba(16,185,129,0.35);cursor:pointer;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);z-index:2}
.amd-amn:hover{transform:scale(1.05);box-shadow:0 16px 56px rgba(16,185,129,0.45)}
.amd-amn-l{font-size:10px;font-weight:700;color:rgba(255,255,255,0.7);text-transform:uppercase;letter-spacing:2px;margin-bottom:4px}
.amd-amn-v{font-size:38px;font-weight:900;color:#fff}
.amd-amn-n{font-size:12px;color:rgba(255,255,255,0.6);margin-top:2px}
.amd-amn-sub{font-size:10px;color:rgba(255,255,255,0.45);margin-top:2px}
.amd-conn{position:relative;width:100%;height:70px;margin-top:-1px}
.amd-bars{display:flex;justify-content:center;align-items:flex-end;gap:16px;padding:0 20px;flex-wrap:wrap}
.amd-bw{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:all 0.3s;position:relative;min-width:60px}
.amd-bw:hover{transform:translateY(-6px);z-index:10}
.amd-bval{font-size:14px;font-weight:800;color:#f1f5f9;margin-bottom:6px}
.amd-bar{width:52px;border-radius:10px 10px 4px 4px;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);position:relative;transform-origin:bottom}
.amd-bw:hover .amd-bar{transform:scaleY(1.06);box-shadow:0 0 24px rgba(16,185,129,0.3)}
.amd-bshim{position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent);background-size:200% 100%;animation:aShimmer 1.5s infinite;border-radius:10px 10px 4px 4px;opacity:0;transition:opacity 0.3s}
.amd-bw:hover .amd-bshim{opacity:1}
.amd-bstar{position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-size:14px}
.amd-blbl{font-size:10px;color:#94a3b8;margin-top:8px;text-align:center;max-width:70px;line-height:1.3;font-weight:600}
.amd-btt{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:rgba(2,26,15,0.97);border:1px solid rgba(16,185,129,0.18);border-radius:14px;padding:14px 18px;white-space:nowrap;z-index:100;box-shadow:0 12px 48px rgba(0,0,0,0.5);margin-bottom:10px;animation:aSlideUp 0.2s}
.amd-btt-n{font-weight:800;color:#f1f5f9;font-size:14px;margin-bottom:5px}
.amd-btt-r{font-size:11px;color:#94a3b8;margin-bottom:3px}
.amd-total{display:inline-flex;align-items:center;gap:10px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.18);border-radius:99px;padding:10px 28px;margin-top:28px;font-size:14px;font-weight:600;color:#34d399}
.amd-total b{font-weight:900;font-size:22px}

/* LAYOUTS */
.amd-2col{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px}
.amd-3col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:28px}

/* DONUT */
.amd-donut{display:flex;align-items:center;justify-content:center;gap:32px;padding:14px 0}
.amd-dleg{display:flex;flex-direction:column;gap:8px}
.amd-dli{display:flex;align-items:center;gap:10px;font-size:12px;color:#94a3b8}
.amd-ddot{width:10px;height:10px;border-radius:3px;flex-shrink:0}

/* PROGRESS */
.amd-pp{padding:14px;background:rgba(2,26,15,0.5);border-radius:14px;border:1px solid rgba(16,185,129,0.06)}
.amd-pp-hd{display:flex;justify-content:space-between;margin-bottom:8px}
.amd-pp-lb{font-size:12px;color:#94a3b8;font-weight:500}
.amd-pp-pc{font-size:12px;font-weight:700}
.amd-pbar{width:100%;height:8px;background:rgba(148,163,184,0.08);border-radius:99px;overflow:hidden}
.amd-pbar-sm{width:80px;height:6px}
.amd-pfill{height:100%;border-radius:99px;transition:width 2s cubic-bezier(0.4,0,0.2,1)}
.amd-pp-ft{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:#64748b}

/* ACTIVITY */
.amd-afeed-hd{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#34d399;font-weight:600}
.amd-afeed-dot{width:6px;height:6px;border-radius:50%;background:#34d399;animation:aPulse 2s infinite}
.amd-afeed-list{max-height:400px;overflow-y:auto}
.amd-ai{display:flex;align-items:flex-start;gap:14px;padding:13px;border-radius:12px;transition:all 0.3s;cursor:pointer;border-bottom:1px solid rgba(16,185,129,0.04)}
.amd-ai:hover{background:rgba(16,185,129,0.04)}
.amd-aico{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.amd-aico-reg{background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.2);color:#34d399}
.amd-aico-hlt{background:rgba(96,165,250,0.1);border:1px solid rgba(96,165,250,0.2);color:#60a5fa}
.amd-aico-alt{background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);color:#f87171}
.amd-aico-ach{background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.2);color:#fbbf24}
.amd-aico-rpt{background:rgba(139,92,246,0.1);border:1px solid rgba(139,92,246,0.2);color:#a78bfa}
.amd-atxt{font-size:13px;color:#cbd5e1;line-height:1.5}
.amd-atxt b{font-weight:600;color:#f1f5f9}
.amd-atxt .hl{color:#34d399}
.amd-atime{font-size:11px;color:#64748b;margin-top:2px}

/* TABLE */
.amd-tbl-sec{background:rgba(10,38,24,0.45);backdrop-filter:blur(10px);border:1px solid rgba(16,185,129,0.08);border-radius:22px;padding:24px;margin-bottom:28px}
.amd-tbl-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px}
.amd-srch{display:flex;align-items:center;gap:8px;background:rgba(2,26,15,0.5);border:1px solid rgba(16,185,129,0.12);border-radius:12px;padding:9px 14px;width:300px;transition:border-color 0.3s}
.amd-srch:focus-within{border-color:rgba(16,185,129,0.35)}
.amd-srch input{background:transparent;border:none;outline:none;color:#e2e8f0;font-size:13px;width:100%;font-family:inherit}
.amd-srch input::placeholder{color:#475569}
.amd-fbtn{display:flex;align-items:center;gap:6px;background:rgba(2,26,15,0.5);border:1px solid rgba(16,185,129,0.12);border-radius:12px;padding:9px 14px;color:#94a3b8;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit}
.amd-fbtn:hover{background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.25);color:#34d399}

.amd-tbl{width:100%;border-collapse:separate;border-spacing:0 4px}
.amd-tbl th{text-align:left;padding:10px 10px;font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;border-bottom:1px solid rgba(16,185,129,0.06);white-space:nowrap}
.amd-tbl th.sort{cursor:pointer;user-select:none}
.amd-tbl th.sort:hover{color:#34d399}
.amd-tbl td{padding:11px 10px;font-size:12px;color:#cbd5e1;border-bottom:1px solid rgba(16,185,129,0.03)}
.amd-tbl tbody tr{transition:all 0.3s;cursor:pointer}
.amd-tbl tbody tr:hover{background:rgba(16,185,129,0.04)}
.amd-ucell{display:flex;align-items:center;gap:10px}
.amd-uav{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;color:#fff;flex-shrink:0}
.amd-uname{font-weight:600;color:#f1f5f9;font-size:13px}
.amd-umeta{font-size:10px;color:#64748b}
.amd-rnum{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;font-weight:700;font-size:12px}
.amd-pcell{display:flex;align-items:center;gap:8px}
.amd-ptxt{font-size:11px;color:#94a3b8;font-weight:600}

.amd-sbdg{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:11px;font-weight:600}
.amd-sbdg-a{background:rgba(52,211,153,0.1);color:#34d399;border:1px solid rgba(52,211,153,0.2)}
.amd-sbdg-i{background:rgba(248,113,113,0.1);color:#f87171;border:1px solid rgba(248,113,113,0.2)}
.amd-sdot{width:6px;height:6px;border-radius:50%}
.amd-sdot-a{background:#34d399;animation:aPulse 2s infinite}
.amd-sdot-i{background:#f87171}

.amd-abtn{width:32px;height:32px;border-radius:8px;background:rgba(16,185,129,0.05);border:1px solid rgba(16,185,129,0.08);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.3s;color:#94a3b8;font-size:14px;margin-right:4px}
.amd-abtn:hover{background:rgba(16,185,129,0.12);border-color:rgba(16,185,129,0.25);color:#34d399}
.amd-actcell{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;min-width:116px}

/* QUICK STATS */
.amd-qs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px}
.amd-qsi{background:rgba(10,38,24,0.45);backdrop-filter:blur(10px);border-radius:16px;padding:18px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:all 0.4s}
.amd-qsi:hover{transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
.amd-qsi-ico{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:21px;flex-shrink:0}
.amd-qsi-v{font-weight:800;color:#f1f5f9}
.amd-qsi-l{font-size:11px;color:#94a3b8;font-weight:500;margin-top:2px}

/* COVERAGE CARDS */
.amd-cov{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;transition:all 0.3s;cursor:pointer;border:1px solid rgba(16,185,129,0.05);margin-bottom:4px}
.amd-cov:hover{background:rgba(16,185,129,0.04);border-color:rgba(16,185,129,0.12)}
.amd-cov-ring{width:44px;height:44px;position:relative;flex-shrink:0}
.amd-cov-pct{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:10px;font-weight:800;color:#f1f5f9}

/* MODAL */
.amd-modal-bg{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:1000;animation:aFade 0.3s}
.amd-modal{background:linear-gradient(135deg,#0a2618,#021a0f);border:1px solid rgba(16,185,129,0.12);border-radius:24px;padding:32px;width:620px;max-width:93vw;max-height:90vh;overflow-y:auto;animation:aSlideUp 0.4s cubic-bezier(0.4,0,0.2,1);position:relative}
.amd-modal-x{position:absolute;top:16px;right:16px;width:34px;height:34px;border-radius:10px;background:rgba(16,185,129,0.08);border:none;color:#94a3b8;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.3s}
.amd-modal-x:hover{background:rgba(248,113,113,0.2);color:#f87171}
.amd-modal-av{width:80px;height:80px;border-radius:24px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:28px;color:#fff;margin:0 auto 16px;box-shadow:0 12px 40px rgba(0,0,0,0.35)}
.amd-modal-nm{font-size:22px;font-weight:900;color:#f1f5f9;text-align:center}
.amd-modal-id{font-size:13px;color:#64748b;margin-top:4px;text-align:center}
.amd-modal-st{text-align:center;margin-top:8px}
.amd-modal-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:20px 0}
.amd-modal-sc{background:rgba(2,26,15,0.5);border:1px solid rgba(16,185,129,0.06);border-radius:14px;padding:12px;text-align:center}
.amd-modal-sv{font-size:18px;font-weight:800;color:#f1f5f9}
.amd-modal-sl{font-size:9px;color:#64748b;margin-top:3px;line-height:1.3}
.amd-modal-info{display:flex;align-items:center;gap:10px;padding:10px;background:rgba(2,26,15,0.3);border-radius:12px}
.amd-modal-il{font-size:10px;color:#64748b}
.amd-modal-iv{font-size:13px;font-weight:600;color:#e2e8f0}
.amd-modal-acts{display:flex;gap:10px;margin-top:20px}
.amd-mbtn{flex:1;padding:12px;border-radius:14px;font-weight:600;font-size:13px;cursor:pointer;transition:all 0.3s;font-family:inherit;text-align:center}
.amd-mbtn-o{border:1px solid rgba(16,185,129,0.25);background:rgba(16,185,129,0.08);color:#34d399}
.amd-mbtn-o:hover{background:rgba(16,185,129,0.15)}
.amd-mbtn-p{border:none;background:linear-gradient(135deg,#10b981,#059669);color:#fff;box-shadow:0 4px 20px rgba(16,185,129,0.35)}
.amd-mbtn-p:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(16,185,129,0.45)}

/* NOTIFICATIONS */
.amd-notif-bk{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.45);z-index:999}
.amd-notif{position:fixed;top:0;right:0;bottom:0;width:390px;background:rgba(2,26,15,0.97);backdrop-filter:blur(28px);border-left:1px solid rgba(16,185,129,0.1);z-index:1000;padding:24px;animation:aSlideR 0.3s;overflow-y:auto}
.amd-notif-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
.amd-notif-t{font-size:18px;font-weight:800;color:#f1f5f9}
.amd-nc{padding:14px;border-radius:14px;background:rgba(10,38,24,0.5);border:1px solid rgba(16,185,129,0.06);margin-bottom:10px;cursor:pointer;transition:all 0.3s}
.amd-nc:hover{background:rgba(10,38,24,0.8);border-color:rgba(16,185,129,0.12)}
.amd-nc-ct{display:flex;align-items:flex-start;gap:12px}
.amd-nc-t{font-size:13px;font-weight:600;color:#f1f5f9;margin-bottom:4px}
.amd-nc-d{font-size:12px;color:#94a3b8;margin-bottom:4px}
.amd-nc-tm{font-size:11px;color:#64748b}

.amd-ft{text-align:center;padding:20px;color:#475569;font-size:12px;border-top:1px solid rgba(16,185,129,0.06)}
.amd-ft .hl{color:#34d399}

.amd--light{background:linear-gradient(180deg,#f7fbff 0%,#f5f9ff 46%,#eef6ff 100%);color:#334155}
.amd--light ::-webkit-scrollbar-track{background:#e8eef7}
.amd--light ::-webkit-scrollbar-thumb{background:rgba(2,107,142,0.22)}
.amd--light .amd-orb{opacity:0.12}
.amd--light .amd-sb{background:rgba(255,255,255,0.92);border-right:1px solid #e2e8f0;box-shadow:18px 0 40px rgba(15,23,42,0.05)}
.amd--light .amd-sb-logo{border-bottom:1px solid #e2e8f0}
.amd--light .amd-sb-sub,.amd--light .amd-nl,.amd--light .amd-pc-ml,.amd--light .amd-hdr-st,.amd--light .amd-sec-st,.amd--light .amd-umeta,.amd--light .amd-ptxt,.amd--light .amd-qsi-l,.amd--light .amd-modal-id,.amd--light .amd-modal-sl,.amd--light .amd-modal-il,.amd--light .amd-nc-d,.amd--light .amd-nc-tm,.amd--light .amd-atime,.amd--light .amd-blbl{color:#64748b}
.amd--light .amd-pc{background:linear-gradient(145deg,#eefbff,#f7fbff);border:1px solid rgba(2,107,142,0.12);box-shadow:0 16px 34px rgba(2,107,142,0.08)}
.amd--light .amd-pc-glow{background:radial-gradient(circle,rgba(13,180,185,0.14),transparent 65%)}
.amd--light .amd-pc-name,.amd--light .amd-hdr-t,.amd--light .amd-sc-val,.amd--light .amd-sec-t,.amd--light .amd-uname,.amd--light .amd-qsi-v,.amd--light .amd-modal-nm,.amd--light .amd-modal-sv,.amd--light .amd-notif-t,.amd--light .amd-bval{color:#0f172a}
.amd--light .amd-pc-desg,.amd--light .amd-ft .hl{color:#026b8e}
.amd--light .amd-pc-loc,.amd--light .amd-ft,.amd--light .amd-atxt{color:#475569}
.amd--light .amd-pc-mi{background:#ffffff;border:1px solid #dbe7f0}
.amd--light .amd-pc-mv{color:#2563eb}
.amd--light .amd-ni{color:#475569}
.amd--light .amd-ni:hover{background:rgba(13,180,185,0.08);color:#0f172a}
.amd--light .amd-ni-act{color:#0f172a;background:linear-gradient(135deg,rgba(13,180,185,0.12),rgba(59,130,246,0.1));border-color:rgba(2,107,142,0.18)}
.amd--light .amd-badge{background:linear-gradient(135deg,#13b4b9,#3b82f6)}
.amd--light .amd-sb-ft{border-top:1px solid #e2e8f0}
.amd--light .amd-dbtn,.amd--light .amd-nbtn{background:#ffffff;border:1px solid #dbe3ee;color:#334155;box-shadow:0 8px 20px rgba(15,23,42,0.04)}
.amd--light .amd-dbtn:hover,.amd--light .amd-nbtn:hover{background:#f0f9ff;border-color:rgba(2,107,142,0.25);color:#026b8e}
.amd--light .amd-ndot{border-color:#ffffff}
.amd--light .amd-sc,.amd--light .amd-sec,.amd--light .amd-tbl-sec,.amd--light .amd-qsi{background:rgba(255,255,255,0.9);border:1px solid #e2e8f0;box-shadow:0 18px 40px rgba(15,23,42,0.06)}
.amd--light .amd-sc:hover,.amd--light .amd-qsi:hover{box-shadow:0 20px 44px rgba(2,107,142,0.12)}
.amd--light .amd-total{background:rgba(13,180,185,0.1);border:1px solid rgba(13,180,185,0.24);color:#026b8e}
.amd--light .amd-total b{color:#0f172a}
.amd--light .amd-btt{background:#ffffff;border:1px solid #dbe7f0;box-shadow:0 18px 40px rgba(15,23,42,0.12)}
.amd--light .amd-btt-n{color:#0f172a}
.amd--light .amd-btt-r{color:#64748b}
.amd--light .amd-pp{background:#ffffff;border:1px solid #e2e8f0}
.amd--light .amd-pbar,.amd--light .amd-rank-bar{background:#e2e8f0}
.amd--light .amd-pp-lb,.amd--light .amd-pp-ft{color:#64748b}
.amd--light .amd-cov{background:#ffffff;border:1px solid #e2e8f0}
.amd--light .amd-cov:hover,.amd--light .amd-ai:hover,.amd--light .amd-nc:hover,.amd--light .amd-tbl tbody tr:hover{background:rgba(13,180,185,0.06)}
.amd--light .amd-cov-pct{color:#0f172a}
.amd--light .amd-ai{border-bottom:1px solid #edf2f7}
.amd--light .amd-atxt b{color:#0f172a}
.amd--light .amd-srch,.amd--light .amd-fbtn{background:#ffffff;border:1px solid #dbe3ee;color:#475569}
.amd--light .amd-srch input{color:#0f172a}
.amd--light .amd-srch input::placeholder{color:#94a3b8}
.amd--light .amd-fbtn:hover{background:#f0f9ff;border-color:rgba(2,107,142,0.25);color:#026b8e}
.amd--light .amd-tbl th{color:#64748b;border-bottom:1px solid #e2e8f0}
.amd--light .amd-tbl td{color:#475569;border-bottom:1px solid #edf2f7}
.amd--light .amd-abtn{background:#ffffff;border:1px solid #dbe3ee;color:#64748b}
.amd--light .amd-abtn:hover{background:#f0f9ff;border-color:rgba(2,107,142,0.25);color:#026b8e}
.amd--light .amd-modal-bg{background:rgba(15,23,42,0.35)}
.amd--light .amd-modal{background:linear-gradient(180deg,#f8fbff,#ffffff);border:1px solid #e2e8f0;box-shadow:0 24px 60px rgba(15,23,42,0.16)}
.amd--light .amd-modal-x{background:#f1f5f9;color:#64748b}
.amd--light .amd-modal-sc,.amd--light .amd-modal-info{background:#ffffff;border:1px solid #e2e8f0}
.amd--light .amd-modal-iv{color:#334155}
.amd--light .amd-notif{background:#ffffff;border-left:1px solid #e2e8f0;box-shadow:-18px 0 42px rgba(15,23,42,0.08)}
.amd--light .amd-nc{background:#f8fbff;border:1px solid #e2e8f0}

.amd-prof{background:rgba(255,255,255,0.9);border:1px solid #e2e8f0;border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(15,23,42,0.06);margin-bottom:28px}
.amd-prof-head{padding:28px 30px;background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:16px}
.amd-prof-title{font-size:30px;font-weight:900;letter-spacing:-0.03em}
.amd-prof-body{padding:28px}
.amd-prof-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:20px}
.amd-prof-panel{background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:22px}
.amd-prof-hero{display:flex;align-items:flex-start;gap:18px}
.amd-prof-av{width:78px;height:78px;border-radius:22px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900;color:#fff;box-shadow:0 10px 28px rgba(5,150,105,0.24)}
.amd-prof-name{font-size:28px;font-weight:900;color:#0f172a;line-height:1.1}
.amd-prof-role{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(16,185,129,0.12);color:#047857;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-top:10px}
.amd-prof-pills{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.amd-prof-pill{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:#f8fbff;border:1px solid #dbe7f0;color:#334155;font-size:12px;font-weight:600}
.amd-prof-label{font-size:12px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:14px}
.amd-prof-list{display:flex;flex-direction:column;gap:14px}
.amd-prof-item{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #edf2f7}
.amd-prof-item:last-child{padding-bottom:0;border-bottom:none}
.amd-prof-item-l{font-size:13px;font-weight:700;color:#64748b}
.amd-prof-item-v{font-size:14px;font-weight:600;color:#0f172a;text-align:right}
.amd-edit-wrap{display:flex;flex-direction:column;gap:22px}
.amd-edit-sec{background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:24px}
.amd-edit-title{font-size:20px;font-weight:800;color:#0f172a;margin-bottom:18px}
.amd-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.amd-edit-field{display:flex;flex-direction:column;gap:8px}
.amd-edit-field.full{grid-column:1/-1}
.amd-edit-field label{font-size:13px;font-weight:700;color:#334155}
.amd-edit-field input{width:100%;padding:14px 16px;border-radius:14px;border:1px solid #dbe3ee;background:#ffffff;font-size:14px;color:#0f172a;outline:none;transition:border-color 0.2s, box-shadow 0.2s;font-family:inherit}
.amd-edit-field input:focus{border-color:rgba(2,107,142,0.45);box-shadow:0 0 0 4px rgba(2,107,142,0.12)}
.amd-edit-field input::placeholder{color:#94a3b8}
.amd-edit-help{font-size:12px;color:#64748b}
.amd-edit-actions{display:flex;justify-content:flex-end;gap:12px}
.amd-btn{padding:12px 18px;border-radius:14px;font-size:14px;font-weight:700;border:none;cursor:pointer;transition:all 0.25s ease;font-family:inherit}
.amd-btn-secondary{background:linear-gradient(135deg,#10b981 0%,#059669 100%);border:1px solid rgba(255,255,255,0.18);color:#ffffff;box-shadow:0 10px 24px rgba(5,150,105,0.18)}
.amd-btn-secondary:hover{filter:brightness(1.04);transform:translateY(-1px)}
.amd-btn-primary{background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:#fff;box-shadow:0 10px 24px rgba(5,150,105,0.22)}
.amd-inline-note{margin-bottom:18px;padding:13px 16px;border-radius:14px;font-size:13px;font-weight:600}
.amd-inline-note.success{background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.2);color:#047857}
.amd-docs{display:flex;flex-wrap:wrap;gap:14px}
.amd-doc-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 18px;border-radius:16px;border:none;background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.25s ease;box-shadow:0 10px 24px rgba(5,150,105,0.22)}
.amd-doc-btn:hover{transform:translateY(-2px)}
.amd-empty-copy{font-size:14px;color:#64748b;line-height:1.7}
.amd-prof-body .visiting-card-container{min-height:auto;padding:20px 0 8px;background:transparent}
.amd-prof-body .visiting-card-wrapper{max-width:450px;margin:0 auto;display:flex;flex-direction:column;align-items:center}
.amd-prof-body .visiting-card{width:450px;max-width:100%;aspect-ratio:1.8 / 1}
.amd-prof-body .card-left-accent{background:linear-gradient(180deg,#10b981,#059669)}
.amd-prof-body .card-right-details{padding:16px 16px 12px 16px}
.amd-prof-body .company-name,.amd-prof-body .card-organization,.amd-prof-body .card-detail-label{color:#059669}
.amd-prof-body .card-member-id-visiting{color:#047857}
.amd-prof-body .card-status-badge{padding:6px 14px}
.amd-prof-body .card-status-badge.active{background:#86efac;color:#14532d;border-color:#166534}
.amd-prof-body .card-upload-section{margin-bottom:12px;padding-top:12px}
.amd-prof-body .file-input-wrapper{display:flex;justify-content:center;width:100%}
.amd-prof-body .card-download-section{margin-top:10px;gap:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:360px;width:100%}
.amd-prof-body .btn-upload-picture,.amd-prof-body .btn-download-visiting,.amd-prof-body .btn-print-visiting{padding:11px 18px;font-size:0.92rem;border-radius:12px;justify-content:center;min-width:0}
.amd-prof-body .btn-upload-picture,.amd-prof-body .btn-download-visiting{background:linear-gradient(135deg,#10b981 0%,#059669 100%);box-shadow:0 10px 24px rgba(5,150,105,0.22)}
.amd-prof-body .btn-print-visiting{grid-column:1 / -1;max-width:160px;justify-self:center;background:linear-gradient(135deg,#10b981 0%,#059669 100%);border-color:transparent;color:#ffffff;box-shadow:0 10px 24px rgba(5,150,105,0.18)}
.amd-prof-body .btn-print-visiting:hover{filter:brightness(1.04);transform:translateY(-1px)}
.amd--light .amd-prof-head{background:linear-gradient(135deg,#10b981 0%,#059669 100%) !important}
.amd--light .amd-btn-secondary,
.amd--light .amd-btn-primary,
.amd--light .amd-doc-btn,
.amd--light .amd-prof-body .btn-upload-picture,
.amd--light .amd-prof-body .btn-download-visiting,
.amd--light .amd-prof-body .btn-print-visiting{background:linear-gradient(135deg,#10b981 0%,#059669 100%) !important;color:#fff !important}
.amd-logout-modal{width:460px;max-width:92vw;padding:0;overflow:hidden;border-radius:24px}
.amd-logout-top{padding:26px 28px 20px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;position:relative;padding-right:104px}
.amd-logout-chip{display:inline-flex;align-items:center;justify-content:center;width:66px;height:66px;padding:16px;border-radius:20px;background:rgba(255,255,255,0.16);backdrop-filter:blur(10px);font-size:34px;line-height:1;box-shadow:0 10px 24px rgba(0,0,0,0.12);position:absolute;top:34px;right:28px}
.amd-logout-title{font-size:24px;font-weight:900;letter-spacing:-0.03em}
.amd-logout-sub{font-size:13px;color:rgba(255,255,255,0.82);margin-top:6px;line-height:1.5}
.amd-logout-body{padding:22px 28px 28px;background:linear-gradient(180deg,#f3fff8,#ffffff)}
.amd-logout-copy{font-size:14px;line-height:1.7;color:#475569;margin-bottom:22px}
.amd-logout-actions{display:flex;justify-content:flex-end;gap:12px}
.amd-btn-ghost{background:#fff;border:1px solid #bbf7d0;color:#166534}
.amd-btn-ghost:hover{background:#f3fff8}
.amd-btn-danger{background:linear-gradient(135deg,#10b981,#059669);color:#fff;box-shadow:0 12px 28px rgba(5,150,105,0.26)}
.amd-btn-danger:hover{transform:translateY(-1px);box-shadow:0 16px 34px rgba(5,150,105,0.32)}

@media(max-width:1400px){.amd-sg{grid-template-columns:repeat(3,1fr)}.amd-qs{grid-template-columns:repeat(2,1fr)}}
@media(max-width:1100px){.amd-2col,.amd-3col,.amd-prof-grid{grid-template-columns:1fr}.amd-sg{grid-template-columns:repeat(2,1fr)}.amd-sb{width:260px}}
@media(max-width:768px){.amd{flex-direction:column}.amd-sb{width:100%;min-height:auto;position:relative}.amd-main{padding:16px}.amd-sg,.amd-qs{grid-template-columns:1fr}.amd-tbl-hd{flex-direction:column;align-items:stretch}.amd-srch{width:100%}.amd-hdr{flex-direction:column;align-items:flex-start}.amd-notif{width:100%}.amd-modal-grid{grid-template-columns:1fr 1fr}.amd-prof-head{padding:22px;align-items:flex-start;flex-direction:column}.amd-prof-body{padding:20px}.amd-edit-grid{grid-template-columns:1fr}.amd-edit-actions,.amd-logout-actions{flex-direction:column}.amd-btn{width:100%}.amd-prof-body .visiting-card-container{padding:16px 6px 12px}.amd-prof-body .visiting-card{width:100%}.amd-prof-body .card-download-section{grid-template-columns:1fr;max-width:100%}.amd-prof-body .btn-upload-picture,.amd-prof-body .btn-download-visiting,.amd-prof-body .btn-print-visiting{width:100%;justify-content:center;max-width:none}.amd-logout-body,.amd-logout-top{padding-left:20px;padding-right:20px}}
`;

// ===================== HELPERS =====================
const AnimNum = ({ value, dur = 1200 }) => {
 const [d, setD] = useState(0);
 useEffect(() => {
  let s = 0; const inc = value / (dur / 16);
  const t = setInterval(() => { s += inc; if (s >= value) { setD(value); clearInterval(t); } else setD(Math.floor(s)); }, 16);
  return () => clearInterval(t);
 }, [value, dur]);
 return <>{d}</>;
};

const SVGConn = ({ count }) => {
 const tw = count * 80, cx = tw / 2;
 return (
  <svg width="100%" height="70" viewBox={`0 0 ${tw} 70`} style={{ overflow:'visible' }}>
   {Array.from({ length: count }).map((_, i) => {
    const x = i * 80 + 40;
    return (<g key={i}>
     <line x1={cx} y1="0" x2={x} y2="62" stroke={SOLID_COLORS[i%9]} strokeWidth="2.5" strokeDasharray="6,4" opacity="0.4">
      <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.4s" repeatCount="indefinite" />
     </line>
     <circle cx={x} cy="62" r="5" fill={SOLID_COLORS[i%9]} opacity="0.7">
      <animate attributeName="r" values="4;6;4" dur="2.5s" repeatCount="indefinite" />
     </circle>
    </g>);
   })}
   <circle cx={cx} cy="0" r="7" fill="#10b981" opacity="0.9" />
  </svg>
 );
};

const Donut = ({ data, size = 180 }) => {
 const total = data.reduce((s, d) => s + d.value, 0), r = size / 2 - 16, c = 2 * Math.PI * r;
 let acc = 0;
 return (
  <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
   <circle
    cx={size/2}
    cy={size/2}
    r={r}
    fill="none"
    stroke="rgba(148,163,184,0.22)"
    strokeWidth="16"
   />
   {total <= 0 && (
    <circle
     cx={size/2}
     cy={size/2}
     r={r}
     fill="none"
     stroke="rgba(59,130,246,0.32)"
     strokeWidth="16"
     strokeDasharray={`${c * 0.24} ${c * 0.76}`}
     strokeLinecap="round"
     transform={`rotate(-90 ${size/2} ${size/2})`}
    />
   )}
   {data.map((item, i) => {
    if (total <= 0) return null;
    const p = item.value / total, da = `${c * p} ${c * (1 - p)}`, doff = -c * acc; acc += p;
    return <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={item.color} strokeWidth="16" strokeDasharray={da} strokeDashoffset={doff} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:'all 1s', cursor:'pointer' }} opacity="0.85"><animate attributeName="opacity" from="0" to="0.85" dur="1s" fill="freeze" /></circle>;
   })}
   <text x={size/2} y={size/2-10} textAnchor="middle" fill="#0f172a" fontSize="26" fontWeight="900">{total.toLocaleString()}</text>
   <text x={size/2} y={size/2+12} textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="500">Total Today</text>
  </svg>
 );
};

const MiniRing = ({ pct, color, size = 44 }) => {
 const r = size / 2 - 5, c = 2 * Math.PI * r;
 return (
  <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
   <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="4" />
   <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${c*pct/100} ${c*(1-pct/100)}`} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:'all 1.5s ease' }} />
  </svg>
 );
};

const ini = n => n ? n.split(' ').map(w => w[0]).join('') : '';
const aIcon = t => ({ registration:'', health:'', alert:'', achievement:'', report:'', info:'' }[t] || '');
const aClass = t => ({ registration:'reg', health:'hlt', alert:'alt', achievement:'ach', report:'rpt', info:'hlt' }[t] || 'reg');
const safeNum = v => Number.isFinite(Number(v)) ? Number(v) : 0;
const safeText = v => (v == null ? '' : String(v));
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
const buildAMProfile = (amProfile, storedExtraDetails = {}, fallbackId = '') => {
 const merged = { ...storedExtraDetails, ...amProfile };
 const nameParts = getProfileNameParts(merged);
 const fullName = [nameParts.firstName, nameParts.middleName, nameParts.lastName].filter(Boolean).join(' ').trim();
 return {
  ...merged,
  ...nameParts,
  name: fullName || merged.name || 'Area Manager',
  id: merged.id || merged.aarogyadootIdNumber || fallbackId,
  mobileNumber: merged.mobileNumber || merged.phone || '',
  phone: merged.phone || merged.mobileNumber || '',
  status: merged.status || 'Active',
  designation: merged.designation || 'Area Manager',
  addressLine1: merged.addressLine1 || '',
  addressLine2: merged.addressLine2 || '',
  district: merged.district || '',
  city: merged.city || merged.district || '',
  state: merged.state || '',
  pinCode: merged.pinCode || '',
  email: merged.email || '',
  aarogyadootIdNumber: merged.aarogyadootIdNumber || fallbackId || merged.id || '',
  area: merged.area || merged.addressLine2 || merged.city || merged.district || '',
  added_at: merged.added_at || merged.createdAt || merged.created_at || '',
 };
};

// ===================== MAIN COMPONENT =====================
const AMDashboard = () => {
 const [loading, setLoading] = useState(true);
 const [am, setAm] = useState(null);
 const [dcs, setDcs] = useState([]);
 const [acts, setActs] = useState([]);
 const [notifs, setNotifs] = useState([]);
 const [directUsers, setDirectUsers] = useState([]);
 const [activeNav, setActiveNav] = useState('dashboard');
 const [selDC, setSelDC] = useState(null);
 const [showNotif, setShowNotif] = useState(false);
 const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
 const [hovBar, setHovBar] = useState(null);
 const [search, setSearch] = useState('');
 const [sortBy, setSortBy] = useState('registrationsToday');
 const [sortDir, setSortDir] = useState('desc');
 const [filterSt, setFilterSt] = useState('all');
 const [profileData, setProfileData] = useState(() => buildAMProfile({}, getStoredUserInfo().extraDetails || {}));
 const [profileDraft, setProfileDraft] = useState(() => buildAMProfile({}, getStoredUserInfo().extraDetails || {}));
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
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const amMemberId = userInfo?.extraDetails?.member_id;

    if (!amMemberId) {
     throw new Error('AM member_id not found in localStorage userInfo.extraDetails.member_id');
    }

    const dashRes = await axios.post(`${API_BASE}get-am-dashboard.php`, {
     member_id: amMemberId,
    });

    if (dashRes?.data?.status !== 'success') {
     throw new Error(dashRes?.data?.message || 'Failed to fetch AM dashboard data');
    }

    const backendAm = dashRes.data.am || {};
    const mergedAm = {
     ...backendAm,
     phone: backendAm.phone || backendAm.mobileNumber || userInfo?.mobileNumber || '',
     email: backendAm.email || userInfo?.email || '',
    };

    setAm(mergedAm);
    setDcs(Array.isArray(dashRes.data.dcs) ? dashRes.data.dcs : []);
    setActs(Array.isArray(dashRes.data.activities) ? dashRes.data.activities : []);
    setNotifs(Array.isArray(dashRes.data.notifications) ? dashRes.data.notifications : []);
    setDirectUsers(Array.isArray(dashRes.data.directUsers) ? dashRes.data.directUsers : []);
    const mergedProfile = buildAMProfile(mergedAm, userInfo?.extraDetails || {}, mergedAm?.id);
    setProfileData(mergedProfile);
    setProfileDraft(mergedProfile);
   } catch(err){
    console.error('Failed to load AM dashboard:', err);
    const fallbackUserInfo = getStoredUserInfo();
    const fallbackProfile = buildAMProfile({}, fallbackUserInfo?.extraDetails || {}, fallbackUserInfo?.login_id || '');
    setAm(fallbackProfile);
    setDcs([]);
    setActs([]);
    setNotifs([]);
    setDirectUsers([]);
    setProfileData(fallbackProfile);
    setProfileDraft(fallbackProfile);
   } finally{
    setLoading(false);
   }
  };
  load();
 }, []);

 const stats = useMemo(() => {
  if (!dcs.length) {
   return {
    totalReg: 0,
    totalTCs: 0,
    totalADs: 0,
    activeADs: 0,
    inactiveADs: 0,
    activeTCs: 0,
    inactiveTCs: 0,
    activeDCs: 0,
    inactiveDCs: 0,
    maxReg: 0,
    top: null,
    attention: [],
    totalTarget: 0,
    totalAllReg: 0,
    adTargetDone: 0,
    tcTargetDone: 0,
    healthCamps: 0,
    avgCoverage: 0,
    totalPop: 0,
    avgReg: 0,
   };
  }
  const totalReg = dcs.reduce((s,d) => s + safeNum(d.registrationsToday), 0);
  const totalTCs = dcs.reduce((s,d) => s + safeNum(d.totalTCs), 0);
  const totalADs = dcs.reduce((s,d) => s + safeNum(d.totalAarogyadoots), 0);
  const activeADs = dcs.reduce((s,d) => s + safeNum(d.activeAarogyadoots), 0);
  const activeTCs = dcs.reduce((s,d) => s + safeNum(d.activeTCs), 0);
  const activeDCs = dcs.filter(d => safeText(d.status) === 'active').length;
  const maxReg = Math.max(0, ...dcs.map(d => safeNum(d.registrationsToday)));
  const top = dcs.reduce((m,d) => safeNum(d.registrationsToday) > safeNum(m?.registrationsToday) ? d : m, dcs[0] || null);
  const attention = dcs.filter(d => safeNum(d.registrationsToday) < safeNum(d.target) * 0.35);
  const totalTarget = dcs.reduce((s,d) => s + safeNum(d.target), 0);
  const totalAllReg = dcs.reduce((s,d) => s + safeNum(d.totalRegistrations), 0);
  const adTargetDone = dcs.reduce((s,d) => s + safeNum(d.adTargetAchieved), 0);
  const tcTargetDone = dcs.reduce((s,d) => s + safeNum(d.tcTargetAchieved), 0);
  const healthCamps = dcs.reduce((s,d) => s + safeNum(d.healthCamps), 0);
  const avgCoverage = Math.round(dcs.reduce((s,d) => s + safeNum(d.coveragePercent), 0) / dcs.length);
  const totalPop = dcs.reduce((s,d) => s + safeNum(d.population), 0);
  return { totalReg, totalTCs, totalADs, activeADs, inactiveADs: totalADs-activeADs, activeTCs, inactiveTCs: totalTCs-activeTCs, activeDCs, inactiveDCs: dcs.length-activeDCs, maxReg, top, attention, totalTarget, totalAllReg, adTargetDone, tcTargetDone, healthCamps, avgCoverage, totalPop, avgReg: Math.round(totalReg / dcs.length) };
 }, [dcs]);

 const filtered = useMemo(() => {
  return dcs.filter(d => {
   const q = search.toLowerCase();
   const ms = safeText(d.name).toLowerCase().includes(q) || safeText(d.district).toLowerCase().includes(q);
   const mf = filterSt==='all' || safeText(d.status)===filterSt;
   return ms && mf;
  }).sort((a,b) => (sortDir==='asc'?1:-1)*(safeNum(a?.[sortBy]) - safeNum(b?.[sortBy])));
 }, [dcs, search, sortBy, sortDir, filterSt]);

 const donutData = dcs.map((d,i) => ({ label:safeText(d.district) || `District ${i+1}`, value:safeNum(d.registrationsToday), color:SOLID_COLORS[i%9] }));
 const unread = notifs.filter(n => !n.read).length;
 const now = new Date();
 const dateStr = now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
 const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
 const overallProg = stats.totalTarget ? Math.round((stats.totalReg/stats.totalTarget)*100) : 0;
 const handleSort = f => { if(sortBy===f) setSortDir(d=>d==='asc'?'desc':'asc'); else{setSortBy(f);setSortDir('desc');} };
 const rankings = useMemo(() => [...dcs].sort((a,b)=>b.registrationsToday-a.registrationsToday), [dcs]);
 const getDcTcs = (dc) => Array.isArray(dc?.tcs) ? dc.tcs : [];
 const getTcAds = (tc) => Array.isArray(tc?.aarogyadoots) ? tc.aarogyadoots : [];
 const calcProgress = (value, target) => {
  const safeTarget = safeNum(target);
  if (safeTarget <= 0) return 0;
  return Math.round((safeNum(value) / safeTarget) * 100);
 };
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
  setAm((prev) => ({
   ...(prev || {}),
   name: savedProfile.name || prev?.name,
   phone: savedProfile.mobileNumber || prev?.phone,
   email: savedProfile.email || prev?.email,
   district: savedProfile.district || prev?.district,
   state: savedProfile.state || prev?.state,
   designation: savedProfile.designation || prev?.designation,
   id: savedProfile.aarogyadootIdNumber || prev?.id,
   area: savedProfile.area || prev?.area,
  }));
  setProfileMessage('Profile updated successfully in the AM dashboard.');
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
   <div className="amd-prof" style={{ animation:'aSlideUp 0.45s ease both' }}>
    <div className="amd-prof-head">
     <div><div className="amd-prof-title">{panelTitle}</div></div>
     <button className="amd-btn amd-btn-secondary" onClick={() => setActiveNav('dashboard')}>Back to Dashboard</button>
    </div>
    <div className="amd-prof-body">
     {profileMessage && <div className="amd-inline-note success">{profileMessage}</div>}
     {activeNav === 'view-profile' && (
      <div className="amd-prof-grid">
       <div className="amd-prof-panel">
        <div className="amd-prof-hero">
         <div className="amd-prof-av">{ini(profileData.name)}</div>
         <div>
          <div className="amd-prof-name">{profileData.name}</div>
          <div className="amd-prof-role">{profileData.designation || 'Area Manager'}</div>
          <div className="amd-prof-pills">
           <div className="amd-prof-pill">ID: {profileData.aarogyadootIdNumber || profileData.id || 'N/A'}</div>
           <div className="amd-prof-pill">Joined: {getJoinedDate()}</div>
           <div className="amd-prof-pill">Status: {profileData.status || 'Active'}</div>
          </div>
         </div>
        </div>
       </div>
       <div className="amd-prof-panel">
        <div className="amd-prof-label">Quick Contact</div>
        <div className="amd-prof-list">
         <div className="amd-prof-item"><div className="amd-prof-item-l">Mobile Number</div><div className="amd-prof-item-v">{profileData.mobileNumber || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Email</div><div className="amd-prof-item-v">{profileData.email || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Area</div><div className="amd-prof-item-v">{profileData.area || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">State</div><div className="amd-prof-item-v">{profileData.state || 'N/A'}</div></div>
        </div>
       </div>
       <div className="amd-prof-panel">
        <div className="amd-prof-label">Address</div>
        <div className="amd-prof-list">
         <div className="amd-prof-item"><div className="amd-prof-item-l">Address Line 1</div><div className="amd-prof-item-v">{profileData.addressLine1 || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Address Line 2</div><div className="amd-prof-item-v">{profileData.addressLine2 || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">City / State</div><div className="amd-prof-item-v">{[profileData.city, profileData.state].filter(Boolean).join(', ') || 'N/A'}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">PIN Code</div><div className="amd-prof-item-v">{profileData.pinCode || 'N/A'}</div></div>
        </div>
       </div>
       <div className="amd-prof-panel">
        <div className="amd-prof-label">Area Snapshot</div>
        <div className="amd-prof-list">
         <div className="amd-prof-item"><div className="amd-prof-item-l">District Coordinators</div><div className="amd-prof-item-v">{dcs.length}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Total TCs</div><div className="amd-prof-item-v">{stats.totalTCs}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Total Aarogyadoots</div><div className="amd-prof-item-v">{stats.totalADs}</div></div>
         <div className="amd-prof-item"><div className="amd-prof-item-l">Today's Registrations</div><div className="amd-prof-item-v">{stats.totalReg}</div></div>
        </div>
       </div>
      </div>
     )}
     {activeNav === 'edit-profile' && (
      <div className="amd-edit-wrap">
       <div className="amd-edit-sec">
        <div className="amd-edit-title">Personal Information</div>
        <div className="amd-edit-grid">
         <div className="amd-edit-field"><label>First Name</label><input type="text" name="firstName" value={profileDraft.firstName || ''} onChange={handleProfileDraftChange} placeholder="Enter first name" /></div>
         <div className="amd-edit-field"><label>Last Name</label><input type="text" name="lastName" value={profileDraft.lastName || ''} onChange={handleProfileDraftChange} placeholder="Enter last name" /></div>
         <div className="amd-edit-field"><label>Email</label><input type="email" name="email" value={profileDraft.email || ''} onChange={handleProfileDraftChange} placeholder="Enter email" /></div>
         <div className="amd-edit-field"><label>Mobile Number</label><input type="tel" name="mobileNumber" value={profileDraft.mobileNumber || ''} onChange={handleProfileDraftChange} placeholder="Enter mobile number" /></div>
        </div>
       </div>
       <div className="amd-edit-sec">
        <div className="amd-edit-title">Address Information</div>
        <div className="amd-edit-grid">
         <div className="amd-edit-field full"><label>Address Line 1</label><input type="text" name="addressLine1" value={profileDraft.addressLine1 || ''} onChange={handleProfileDraftChange} placeholder="Enter street address" /></div>
         <div className="amd-edit-field full"><label>Address Line 2</label><input type="text" name="addressLine2" value={profileDraft.addressLine2 || ''} onChange={handleProfileDraftChange} placeholder="Enter area or town name" /></div>
         <div className="amd-edit-field"><label>Area</label><input type="text" name="area" value={profileDraft.area || ''} onChange={handleProfileDraftChange} placeholder="Enter area" /></div>
         <div className="amd-edit-field"><label>State</label><input type="text" name="state" value={profileDraft.state || ''} onChange={handleProfileDraftChange} placeholder="Enter state" /></div>
         <div className="amd-edit-field"><label>City</label><input type="text" name="city" value={profileDraft.city || ''} onChange={handleProfileDraftChange} placeholder="Enter city" /></div>
         <div className="amd-edit-field"><label>PIN Code</label><input type="text" name="pinCode" value={profileDraft.pinCode || ''} onChange={handleProfileDraftChange} placeholder="Enter PIN code" />{loadingAddress && <div className="amd-edit-help">Updating district and state from PIN code...</div>}</div>
        </div>
       </div>
       <div className="amd-edit-actions">
        <button className="amd-btn amd-btn-secondary" onClick={() => { setProfileDraft(profileData); setActiveNav('view-profile'); setProfileMessage(''); }}>Cancel</button>
        <button className="amd-btn amd-btn-primary" onClick={handleSaveProfile}>Save Changes</button>
       </div>
      </div>
     )}
     {activeNav === 'card' && <MemberCard member={profileData} userInfo={getStoredUserInfo()} />}
     {activeNav === 'docs' && (
      <div>
       <p className="amd-empty-copy" style={{ marginBottom:20 }}>Note: Downloads Our Documents and follow the user manual for registration and creating users.</p>
       <div className="amd-docs">
        <button className="amd-doc-btn" onClick={() => window.open('API/uploads/docs/All_Documents.pdf', '_blank')}>Our Documents</button>
        <button className="amd-doc-btn" onClick={() => window.open('API/uploads/docs/UserManual.pdf', '_blank')}>User Manual</button>
       </div>
      </div>
     )}
    </div>
   </div>
  );
 };

 if (loading) return (
  <div className="amd"><style>{CSS}</style>
   <div className="amd-orb amd-orb1"/><div className="amd-orb amd-orb2"/>
   <div className="amd-load"><div className="amd-spinner"/><div style={{fontSize:14,color:'#64748b'}}>Loading Area Manager Dashboard...</div></div>
  </div>
 );

 return (
  <div className="amd amd--light">
   <style>{CSS}</style>
   <div className="amd-orb amd-orb1"/><div className="amd-orb amd-orb2"/><div className="amd-orb amd-orb3"/><div className="amd-orb amd-orb4"/>

   {/* SIDEBAR */}
   <aside className="amd-sb">
    <div className="amd-sb-logo">
     <div className="amd-sb-icon">A</div>
     <div><div className="amd-sb-title">Aarogya</div><div className="amd-sb-sub">Area Command Center</div></div>
    </div>
    <div className="amd-pc">
     <div className="amd-pc-glow"/>
     <div style={{position:'relative',zIndex:1}}>
      <div className="amd-pc-av">{ini(am?.name)}</div>
      <div className="amd-pc-name">{am?.name}</div>
      <div className="amd-pc-desg">{am?.designation}</div>
      <div className="amd-pc-loc"> {am?.area}, {am?.state}</div>
      <div className="amd-pc-meta">
       <div className="amd-pc-mi"><div className="amd-pc-mv">{dcs.length}</div><div className="amd-pc-ml">Districts</div></div>
       <div className="amd-pc-mi"><div className="amd-pc-mv">{stats.totalTCs}</div><div className="amd-pc-ml">TCs</div></div>
       <div className="amd-pc-mi"><div className="amd-pc-mv">{stats.totalADs}</div><div className="amd-pc-ml">Aarogyadoots</div></div>
      </div>
     </div>
    </div>

    <div style={{marginBottom:8}}>
     <div className="amd-nl">Menu</div>
     {[
      { id:'dashboard', icon:'', label:'Dashboard', action:() => setActiveNav('dashboard'), active: activeNav === 'dashboard' },
      { id:'view-profile', icon:'', label:'View Profile', action:() => openProfileSection('view-profile'), active: activeNav === 'view-profile' },
      { id:'edit-profile', icon:'', label:'Edit Profile', action:() => openProfileSection('edit-profile'), active: activeNav === 'edit-profile' },
      { id:'card', icon:'', label:'Download Card', action:() => openProfileSection('card'), active: activeNav === 'card' },
      { id:'docs', icon:'', label:'Documents', action:() => openProfileSection('docs'), active: activeNav === 'docs' },
      { id:'logout', icon:'', label:'Logout', action:handleLogout },
     ].map(i => (
      <div
       key={i.id}
       className={`amd-ni ${i.active ? 'amd-ni-act' : ''}`}
       onClick={i.action}
       role="button"
       tabIndex={0}
      >
       <span style={{ fontSize: 15 }}>{i.icon}</span>
       <span>{i.label}</span>
      </div>
     ))}
    </div>
    <div className="amd-sb-ft">
     <div style={{fontSize:11,color:'#475569'}}>Aarogya Portal v2.1.0</div>
     <div style={{fontSize:10,color:'#334155',marginTop:4}}> 2024 Health Department</div>
    </div>
   </aside>

   {/* MAIN */}
   <main className="amd-main">
    <div className="amd-hdr">
     <div>
      <div className="amd-hdr-t">Area Manager</div>
      <div className="amd-hdr-st">
       <span className="amd-live"/><span>{dateStr} {timeStr}</span>
       <span style={{color:'#475569'}}>|</span>
       <span>AM: {am?.name} {am?.area}</span>
       <span style={{color:'#475569'}}>|</span>
       <span>{dcs.length} Districts {stats.totalTCs} TCs {stats.totalADs} Aarogyadoots</span>
      </div>
     </div>
     <div className="amd-hdr-r">
      <div className="amd-dbtn" onClick={handleBackToMember}>Back</div>
      <div className="amd-dbtn">Today <span style={{color:'#64748b',fontSize:12}}>v</span></div>
      <div className="amd-nbtn" onClick={()=>setShowNotif(true)}>!{unread>0&&<div className="amd-ndot"/>}</div>
      <div className="amd-av">{ini(am?.name)}</div>
     </div>
    </div>

    {PROFILE_NAV_ITEMS.includes(activeNav) ? renderProfileContent() : (
    <>
    {/* SUMMARY */}
    <div className="amd-sg">
     {[
      {icon:'DC',label:'Districts',value:dcs.length,grad:'linear-gradient(135deg,#10b981,#059669)',glow:'#10b981',border:'rgba(16,185,129,0.2)',trend:`${stats.activeDCs} active`,up:true},
      {icon:'TC',label:'Taluka Coordinators',value:stats.totalTCs,grad:'linear-gradient(135deg,#8b5cf6,#7c3aed)',glow:'#8b5cf6',border:'rgba(139,92,246,0.2)',trend:`${stats.activeTCs} active`,up:true},
      {icon:'AD',label:'Aarogyadoots',value:stats.totalADs,grad:'linear-gradient(135deg,#06b6d4,#0891b2)',glow:'#06b6d4',border:'rgba(6,182,212,0.2)',trend:`${stats.activeADs} active`,up:true},
      {icon:'Reg',label:"Today's Registrations",value:stats.totalReg,grad:'linear-gradient(135deg,#3b82f6,#2563eb)',glow:'#3b82f6',border:'rgba(59,130,246,0.2)',trend:`Target: ${overallProg}%`,up:overallProg>=50},
      {icon:'Tgt',label:'ADs On Target',value:stats.adTargetDone,grad:'linear-gradient(135deg,#f59e0b,#d97706)',glow:'#f59e0b',border:'rgba(245,158,11,0.2)',trend:`of ${stats.totalADs}`,up:true},
      {icon:'Camp',label:'Health Camps',value:stats.healthCamps,grad:'linear-gradient(135deg,#ec4899,#db2777)',glow:'#ec4899',border:'rgba(236,72,153,0.2)',trend:'This month',up:true},
     ].map((c,idx)=>(
      <div key={idx} className="amd-sc" style={{border:`1px solid ${c.border}`,animation:`aSlideUp 0.5s ease ${idx*70}ms both`}}>
       <div className="amd-sc-glow" style={{background:c.glow}}/>
       <div style={{position:'relative',zIndex:1}}>
        <div className="amd-sc-ico" style={{background:c.grad,boxShadow:`0 4px 16px ${c.glow}35`}}>{c.icon}</div>
        <div className="amd-sc-val"><AnimNum value={c.value}/></div>
        <div className="amd-sc-lbl">{c.label}</div>
        <div className={`amd-sc-tr ${c.up?'amd-tr-up':'amd-tr-dn'}`}>{c.up?'':''} {c.trend}</div>
       </div>
      </div>
     ))}
    </div>

    {/* HIERARCHY */}
    <div className="amd-sec" style={{animation:'aSlideUp 0.5s ease 0.45s both'}}>
     <div className="amd-sec-t"><span>*</span>AM Daily Follow-Up District-wise Registration Summary</div>
     <div className="amd-sec-st">Real-time data from {dcs.length} District Coordinators {stats.totalTCs} TCs {stats.totalADs} Aarogyadoots {am?.area}</div>
     <div className="amd-hier">
      <div className="amd-amn">
       <div className="amd-amn-l">Area Manager</div>
       <div className="amd-amn-v"><AnimNum value={stats.totalReg}/></div>
       <div className="amd-amn-n">{am?.name}</div>
       <div className="amd-amn-sub">{am?.area} {dcs.length} Districts</div>
      </div>
      <div className="amd-conn"><SVGConn count={dcs.length}/></div>
      <div className="amd-bars">
       {dcs.map((dc,idx)=>{
        const bh = Math.max((dc.registrationsToday/(stats.maxReg||1))*160,25);
        const isH = hovBar===idx;
        const prog = calcProgress(dc.registrationsToday, dc.target);
        return(
         <div key={dc.id} className="amd-bw" onMouseEnter={()=>setHovBar(idx)} onMouseLeave={()=>setHovBar(null)} onClick={()=>setSelDC(dc)}>
          {isH&&(
           <div className="amd-btt">
            <div className="amd-btt-n">{dc.name}</div>
            <div className="amd-btt-r"> {dc.district} District</div>
            <div className="amd-btt-r">Today: <span style={{color:'#34d399',fontWeight:700}}>{dc.registrationsToday}</span> / {dc.target} ({prog}%)</div>
            <div className="amd-btt-r">TCs: <span style={{color:'#0f172a',fontWeight:600}}>{dc.totalTCs}</span> ({dc.activeTCs} active)</div>
            <div className="amd-btt-r">Aarogyadoots: <span style={{color:'#0f172a',fontWeight:600}}>{dc.totalAarogyadoots}</span> ({dc.activeAarogyadoots} active)</div>
            <div className="amd-btt-r">Coverage: <span style={{color:dc.coveragePercent>=70?'#34d399':'#fbbf24',fontWeight:600}}>{dc.coveragePercent}%</span></div>
            <div className="amd-btt-r">Top TC: <span style={{color:'#fbbf24'}}>{dc.topTC}</span> ({dc.topTaluka})</div>
           </div>
          )}
          <div className="amd-bval">{dc.registrationsToday}</div>
          <div className="amd-bar" style={{height:bh,background:BAR_GRADIENTS[idx%9],animation:`aGrow 0.8s ease ${0.5+idx*0.09}s both`}}>
           <div className="amd-bshim"/>
           {prog>=75&&<div className="amd-bstar"></div>}
          </div>
          <div className="amd-blbl">{dc.district}</div>
         </div>
        );
       })}
      </div>
      <div className="amd-total"><b>{stats.totalReg.toLocaleString()}</b> Total Registrations across {dcs.length} Districts</div>
     </div>
    </div>

    {/* 3 COLUMN */}
    <div className="amd-3col">
     {/* Donut + Coverage */}
     <div className="amd-sec" style={{animation:'aSlideUp 0.5s ease 0.6s both',padding:22}}>
      <div className="amd-sec-t"><span>*</span>District Distribution</div>
      <div className="amd-sec-st">Registration share by district</div>
      <div style={{display:'flex',justifyContent:'center',padding:'10px 0'}}>
       <Donut data={donutData} size={165}/>
      </div>
      <div className="amd-pp" style={{marginTop:12}}>
       <div className="amd-pp-hd"><span className="amd-pp-lb">Area Target</span><span className="amd-pp-pc" style={{color:'#34d399'}}>{overallProg}%</span></div>
       <div className="amd-pbar"><div className="amd-pfill" style={{width:`${Math.min(overallProg,100)}%`,background:'linear-gradient(90deg,#10b981,#059669)'}}/></div>
       <div className="amd-pp-ft"><span>{stats.totalReg.toLocaleString()}</span><span>{stats.totalTarget.toLocaleString()}</span></div>
      </div>
     </div>

     {/* Rankings + Coverage */}
     <div className="amd-sec" style={{animation:'aSlideUp 0.5s ease 0.7s both',padding:22}}>
      <div className="amd-sec-t"><span>*</span>District Rankings</div>
      <div className="amd-sec-st">Performance leaderboard + coverage</div>
      <div style={{maxHeight:360,overflowY:'auto'}}>
       {rankings.map((dc,idx)=>{
        const medal = idx===0?'':idx===1?'':idx===2?'':'';
        return(
         <div key={dc.id} className="amd-cov" onClick={()=>setSelDC(dc)} style={{animation:`aSlideUp 0.4s ease ${0.8+idx*0.06}s both`}}>
          <div className="amd-cov-ring">
           <MiniRing pct={dc.coveragePercent} color={SOLID_COLORS[idx%9]}/>
           <div className="amd-cov-pct">{dc.coveragePercent}%</div>
          </div>
          <div style={{flex:1,minWidth:0}}>
           <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{fontSize:13,fontWeight:700,color:'#0f172a'}}>{medal} {dc.district}</span>
            <span style={{fontSize:14,fontWeight:800,color:SOLID_COLORS[idx%9]}}>{dc.registrationsToday}</span>
           </div>
           <div style={{fontSize:10,color:'#64748b',marginTop:2}}>{dc.name} {dc.totalTCs} TCs {dc.totalAarogyadoots} ADs</div>
          </div>
         </div>
        );
       })}
      </div>
     </div>

     {/* Activity */}
     <div className="amd-sec" style={{animation:'aSlideUp 0.5s ease 0.8s both',padding:22}}>
      <div className="amd-sec-t" style={{marginBottom:14}}>
       <span>*</span>Live Activity
       <span className="amd-afeed-hd"><span className="amd-afeed-dot"/> Live</span>
      </div>
      <div className="amd-afeed-list">
       {acts.map((a,idx)=>(
        <div key={a.id} className="amd-ai" style={{animation:`aSlideUp 0.4s ease ${0.9+idx*0.04}s both`}}>
         <div className={`amd-aico amd-aico-${aClass(a.type)}`}>{aIcon(a.type)}</div>
         <div style={{flex:1}}>
          <div className="amd-atxt"><b>{a.dc}</b> <span className="hl">({a.district})</span> {a.action}</div>
          <div className="amd-atime">{a.time}</div>
         </div>
        </div>
       ))}
      </div>
     </div>
    </div>

    {/* DC TABLE */}
    <div className="amd-tbl-sec" style={{animation:'aSlideUp 0.5s ease 0.9s both'}}>
     <div className="amd-tbl-hd">
      <div>
       <div className="amd-sec-t"><span>*</span>District Coordinator Management</div>
       <div style={{fontSize:13,color:'#64748b'}}>Monitor all DCs, their TCs, aarogyadoots and coverage across {am?.area}</div>
      </div>
      <div style={{display:'flex',gap:10,alignItems:'center'}}>
       <div className="amd-srch">
        <span style={{color:'#64748b',fontSize:14}}></span>
        <input placeholder="Search DC name or district..." value={search} onChange={e=>setSearch(e.target.value)}/>
       </div>
       <button className="amd-fbtn" onClick={()=>setFilterSt(f=>f==='all'?'active':f==='active'?'inactive':'all')}>
         {filterSt==='all'?'All':filterSt==='active'?'Active':'Inactive'}
       </button>
      </div>
     </div>
     <div style={{overflowX:'auto'}}>
      <table className="amd-tbl">
       <thead><tr>
        <th>#</th><th>District Coordinator</th><th>District</th>
        <th className="sort" onClick={()=>handleSort('registrationsToday')}>Today {sortBy==='registrationsToday'?(sortDir==='desc'?'':''):''}</th>
        <th className="sort" onClick={()=>handleSort('totalTCs')}>TCs {sortBy==='totalTCs'?(sortDir==='desc'?'':''):''}</th>
        <th className="sort" onClick={()=>handleSort('totalAarogyadoots')}>ADs {sortBy==='totalAarogyadoots'?(sortDir==='desc'?'':''):''}</th>
        <th>AD Status</th><th>Target</th><th>Coverage</th><th>Status</th>
        <th className="sort" onClick={()=>handleSort('streak')}>Streak {sortBy==='streak'?(sortDir==='desc'?'':''):''}</th>
        <th>Camps</th><th>Actions</th>
       </tr></thead>
       <tbody>
        {filtered.map((dc,idx)=>{
         const prog=calcProgress(dc.registrationsToday,dc.target);
         const ci=dcs.findIndex(d=>d.id===dc.id);
         const regCls=prog>=75?'#34d399':prog>=50?'#fbbf24':'#f87171';
         const progBg=prog>=75?'linear-gradient(90deg,#34d399,#10b981)':prog>=50?'linear-gradient(90deg,#fbbf24,#f59e0b)':'linear-gradient(90deg,#f87171,#ef4444)';
         const covCls=dc.coveragePercent>=75?'#34d399':dc.coveragePercent>=50?'#fbbf24':'#f87171';
         return(
          <tr key={dc.id}>
           <td><span className="amd-rnum" style={{background:`${SOLID_COLORS[ci%9]}15`,color:SOLID_COLORS[ci%9]}}>{idx+1}</span></td>
           <td>
            <div className="amd-ucell">
             <div className="amd-uav" style={{background:BAR_GRADIENTS[ci%9]}}>{ini(dc.name)}</div>
             <div><div className="amd-uname">{dc.name}</div><div className="amd-umeta">{dc.id} {dc.phone}</div></div>
            </div>
           </td>
           <td> {dc.district}</td>
           <td>
            <span style={{fontWeight:800,fontSize:15,color:regCls}}>{dc.registrationsToday}</span>
            <span style={{color:'#64748b',fontSize:11}}> / {dc.target}</span>
           </td>
           <td>
            <div style={{fontWeight:700,color:'#0f172a',marginBottom:6}}>
             {dc.totalTCs} <span style={{fontSize:10,color:'#64748b'}}>({dc.activeTCs} active)</span>
            </div>
            <div style={{display:'grid',gap:4,minWidth:220}}>
             {getDcTcs(dc).slice(0,3).map((tc) => (
              <div key={tc.member_id || tc.id} style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8,background:'rgba(16,185,129,0.06)',border:'1px solid rgba(16,185,129,0.08)',borderRadius:8,padding:'5px 7px'}}>
               <div style={{minWidth:0,flex:1}}>
                <div style={{fontSize:11,fontWeight:700,color:'#0f172a',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{tc.name || 'TC'}</div>
                <div style={{fontSize:10,color:'#64748b',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{tc.taluka || 'Taluka N/A'} {tc.phone || 'No phone'}</div>
                <div style={{display:'grid',gap:2,marginTop:4}}>
                 {getTcAds(tc).slice(0,2).map((ad) => (
                  <div key={ad.member_id || ad.id} style={{fontSize:10,color:'#0f766e',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>AD: {ad.name || 'Aarogyadoot'} ({ad.id || 'N/A'})</div>
                 ))}
                 {getTcAds(tc).length > 2 && <div style={{fontSize:10,color:'#64748b'}}>+{getTcAds(tc).length - 2} more ADs</div>}
                 {getTcAds(tc).length === 0 && <div style={{fontSize:10,color:'#94a3b8'}}>No ADs assigned</div>}
                </div>
               </div>
               <span className={`amd-sbdg amd-sbdg-${tc.status==='active'?'a':'i'}`} style={{fontSize:10,padding:'3px 7px',flexShrink:0}}>{tc.status || 'inactive'}</span>
              </div>
             ))}
             {getDcTcs(dc).length > 3 && <div style={{fontSize:10,color:'#64748b',fontWeight:600}}>+{getDcTcs(dc).length - 3} more TCs</div>}
             {getDcTcs(dc).length === 0 && <div style={{fontSize:10,color:'#94a3b8'}}>No TCs assigned</div>}
            </div>
           </td>
           <td style={{fontWeight:600,color:'#0f172a'}}>{dc.totalAarogyadoots}</td>
           <td>
            <div style={{display:'flex',gap:6}}>
             <span style={{color:'#34d399',fontWeight:600,fontSize:11}}>{dc.activeAarogyadoots}</span>
             {dc.inactiveAarogyadoots>0&&<span style={{color:'#f87171',fontWeight:600,fontSize:11}}>{dc.inactiveAarogyadoots}</span>}
            </div>
           </td>
           <td>
            <div className="amd-pcell">
             <div className="amd-pbar amd-pbar-sm"><div className="amd-pfill" style={{width:`${Math.min(prog,100)}%`,background:progBg}}/></div>
             <span className="amd-ptxt">{Math.round(prog)}%</span>
            </div>
           </td>
           <td><span style={{fontWeight:700,fontSize:12,color:covCls}}>{dc.coveragePercent}%</span></td>
           <td>
            <span className={`amd-sbdg amd-sbdg-${dc.status==='active'?'a':'i'}`}>
             <span className={`amd-sdot amd-sdot-${dc.status==='active'?'a':'i'}`}/>{dc.status}
            </span>
           </td>
           <td>
            <span style={{display:'inline-flex',alignItems:'center',gap:3,fontWeight:600,fontSize:13,color:dc.streak>=25?'#fbbf24':dc.streak>=10?'#34d399':'#94a3b8'}}>
             {dc.streak>=25?'':dc.streak>=10?'':''}{dc.streak}d
            </span>
           </td>
           <td><span style={{fontSize:12,fontWeight:600,color:'#a78bfa'}}> {dc.healthCamps}</span></td>
           <td>
            <div className="amd-actcell">
             <span className="amd-abtn" onClick={e=>{e.stopPropagation();setSelDC(dc);}} title="View"></span>
             <span className="amd-abtn" title="Message"></span>
             <span className="amd-abtn" title="Call"></span>
            </div>
           </td>
          </tr>
         );
        })}
       </tbody>
      </table>
     </div>
     {filtered.length===0&&<div style={{textAlign:'center',padding:40,color:'#64748b',fontSize:14}}>No DCs found</div>}
    </div>


    {/* DIRECT USERS TABLE */}
    {/* <div className="amd-tbl-sec" style={{animation:'aSlideUp 0.5s ease 0.96s both'}}>
     <div className="amd-tbl-hd">
      <div>
       <div className="amd-sec-t"><span>*</span>Users Created By This AM</div>
       <div style={{fontSize:13,color:'#64748b'}}>Users registered with this AM member ID: {am?.aarogyadootIdNumber || am?.id || 'N/A'}</div>
      </div>
     </div>
     <div style={{overflowX:'auto'}}>
      <table className="amd-tbl">
       <thead><tr><th>#</th><th>User</th><th>Mobile</th><th>User ID</th><th>Payment</th><th>Location</th><th>Created</th></tr></thead>
       <tbody>
        {directUsers.map((user, idx) => (
         <tr key={user.user_id || idx}>
          <td><span className="amd-rnum" style={{background:`${SOLID_COLORS[idx%9]}15`,color:SOLID_COLORS[idx%9]}}>{idx+1}</span></td>
          <td><div className="amd-ucell"><div className="amd-uav" style={{background:BAR_GRADIENTS[idx%9]}}>{ini(user.name)}</div><div><div className="amd-uname">{user.name || 'User'}</div><div className="amd-umeta">{user.email || 'No email'}</div></div></div></td>
          <td>{user.phone || '-'}</td>
          <td>{user.userAutoId || user.cardNumber || '-'}</td>
          <td><span className={`amd-sbdg amd-sbdg-${String(user.paymentStatus || '').toLowerCase()==='paid'?'a':'i'}`}>{user.paymentStatus || 'N/A'}</span></td>
          <td>{user.taluka || user.district || user.state || '-'}</td>
          <td>{user.createdAgo || '-'}</td>
         </tr>
        ))}
       </tbody>
      </table>
     </div>
     {directUsers.length===0&&<div style={{textAlign:'center',padding:28,color:'#64748b',fontSize:14}}>No users created directly under this AM yet</div>}
    </div> */}


    {/* QUICK STATS */}
    <div className="amd-qs" style={{animation:'aSlideUp 0.5s ease 1s both'}}>
     {[
      {label:'Avg Reg / District',value:stats.avgReg,icon:'Avg',border:'rgba(16,185,129,0.2)',bg:'rgba(16,185,129,0.1)'},
      {label:'Top District Today',value:stats.top?.district||'N/A',icon:'Top',border:'rgba(251,191,36,0.2)',bg:'rgba(251,191,36,0.1)',isText:true},
      {label:'Area Coverage',value:`${stats.avgCoverage}%`,icon:'',border:'rgba(139,92,246,0.2)',bg:'rgba(139,92,246,0.1)',isText:true},
      {label:'Population Covered',value:(stats.totalPop/100000).toFixed(1)+'L',icon:'Pop',border:'rgba(6,182,212,0.2)',bg:'rgba(6,182,212,0.1)',isText:true},
     ].map((s,i)=>(
      <div key={i} className="amd-qsi" style={{border:`1px solid ${s.border}`}}>
       <div className="amd-qsi-ico" style={{background:s.bg,border:`1px solid ${s.border}`}}>{s.icon}</div>
       <div><div className="amd-qsi-v" style={{fontSize:s.isText?15:22}}>{s.value}</div><div className="amd-qsi-l">{s.label}</div></div>
      </div>
     ))}
    </div>

    <div className="amd-ft">
     <div>Aarogya Management Portal Area Manager Dashboard</div>
     <div style={{marginTop:4,color:'#334155'}}>
      <span className="hl">{am?.area}</span> {dcs.length} Districts {stats.totalTCs} TCs {stats.totalADs} Aarogyadoots Pop: {(stats.totalPop/100000).toFixed(1)}L
     </div>
    </div>
    </>
    )}
   </main>

   {/* MODAL */}
   {selDC&&(
    <div className="amd-modal-bg" onClick={()=>setSelDC(null)}>
     <div className="amd-modal" onClick={e=>e.stopPropagation()}>
      <button className="amd-modal-x" onClick={()=>setSelDC(null)}>X</button>
      <div className="amd-modal-av" style={{background:BAR_GRADIENTS[dcs.findIndex(d=>d.id===selDC.id)%9]}}>{ini(selDC.name)}</div>
      <div className="amd-modal-nm">{selDC.name}</div>
      <div className="amd-modal-id">{selDC.id} District Coordinator {selDC.district}</div>
      <div className="amd-modal-st">
       <span className={`amd-sbdg amd-sbdg-${selDC.status==='active'?'a':'i'}`}>
        <span className={`amd-sdot amd-sdot-${selDC.status==='active'?'a':'i'}`}/>{selDC.status}
       </span>
      </div>
      <div className="amd-modal-grid">
       {[
        {l:"Today's Reg",v:selDC.registrationsToday,i:''},
        {l:'Total Reg',v:selDC.totalRegistrations.toLocaleString(),i:''},
        {l:'Target',v:selDC.target,i:''},
        {l:'TCs',v:selDC.totalTCs,i:''},
        {l:'Active TCs',v:selDC.activeTCs,i:''},
        {l:'Aarogyadoots',v:selDC.totalAarogyadoots,i:''},
        {l:'Active ADs',v:selDC.activeAarogyadoots,i:''},
        {l:'ADs On Target',v:selDC.adTargetAchieved,i:''},
        {l:'Coverage',v:`${selDC.coveragePercent}%`,i:''},
        {l:'Weekly Avg',v:selDC.weeklyAvg,i:''},
        {l:'Streak',v:`${selDC.streak}d`,i:''},
        {l:'Health Camps',v:selDC.healthCamps,i:''},
       ].map((s,i)=>(
        <div key={i} className="amd-modal-sc">
         <div style={{fontSize:16,marginBottom:3}}>{s.i}</div>
         <div className="amd-modal-sv">{s.v}</div>
         <div className="amd-modal-sl">{s.l}</div>
        </div>
       ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,margin:'0 0 16px'}}>
       <div className="amd-modal-info"><span>*</span><div><div className="amd-modal-il">District</div><div className="amd-modal-iv">{selDC.district}</div></div></div>
       <div className="amd-modal-info"><span>*</span><div><div className="amd-modal-il">Phone</div><div className="amd-modal-iv">{selDC.phone}</div></div></div>
       <div className="amd-modal-info"><span>*</span><div><div className="amd-modal-il">Top TC</div><div className="amd-modal-iv">{selDC.topTC}</div></div></div>
      </div>
      <div className="amd-pp" style={{marginBottom:20}}>
       <div className="amd-pp-hd">
        <span className="amd-pp-lb">Target Progress</span>
        <span style={{fontSize:12,fontWeight:700,color:calcProgress(selDC.registrationsToday, selDC.target)>=75?'#34d399':'#fbbf24'}}>
         {calcProgress(selDC.registrationsToday, selDC.target)}%
        </span>
       </div>
       <div className="amd-pbar" style={{height:10}}>
        <div className="amd-pfill" style={{
         width:`${Math.min(calcProgress(selDC.registrationsToday, selDC.target),100)}%`,
         background:calcProgress(selDC.registrationsToday, selDC.target)>=75?'linear-gradient(90deg,#34d399,#10b981)':'linear-gradient(90deg,#fbbf24,#f59e0b)',
        }}/>
       </div>
      </div>
      <div style={{margin:'0 0 20px'}}>
       <div className="amd-sec-t" style={{fontSize:15,marginBottom:10}}><span>*</span>Taluka Coordinators Under This DC</div>
       <div style={{display:'grid',gap:8,maxHeight:260,overflowY:'auto'}}>
        {getDcTcs(selDC).map((tc) => {
         const tcProgress = calcProgress(tc.registrationsToday, tc.target);
         return (
          <div key={tc.member_id || tc.id} className="amd-modal-info" style={{alignItems:'flex-start',justifyContent:'space-between'}}>
           <div style={{display:'flex',gap:10,minWidth:0}}>
            <span>*</span>
            <div style={{minWidth:0}}>
             <div className="amd-modal-iv" style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{tc.name || 'TC'}</div>
             <div className="amd-modal-il">{tc.id || 'N/A'} {tc.taluka || 'Taluka N/A'} {tc.phone || 'No phone'}</div>
             <div className="amd-modal-il">ADs: {tc.totalAarogyadoots || 0} ({tc.activeAarogyadoots || 0} active) Today: {tc.registrationsToday || 0}/{tc.target || 0} {tcProgress}%</div>
             <div style={{display:'grid',gap:5,marginTop:8}}>
              {getTcAds(tc).map((ad) => (
               <div key={ad.member_id || ad.id} style={{display:'flex',justifyContent:'space-between',gap:8,background:'rgba(16,185,129,0.06)',border:'1px solid rgba(16,185,129,0.08)',borderRadius:8,padding:'6px 8px'}}>
                <div style={{minWidth:0}}>
                 <div style={{fontSize:11,fontWeight:700,color:'#0f172a',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{ad.name || 'Aarogyadoot'}</div>
                 <div className="amd-modal-il">{ad.id || 'N/A'} {ad.taluka || ad.district || 'Location N/A'} {ad.phone || 'No phone'}</div>
                </div>
                <div style={{fontSize:11,fontWeight:800,color:'#10b981',flexShrink:0}}>{ad.registrationsToday || 0}</div>
               </div>
              ))}
              {getTcAds(tc).length === 0 && <div className="amd-modal-il">No Aarogyadoots assigned to this TC yet.</div>}
             </div>
            </div>
           </div>
           <span className={`amd-sbdg amd-sbdg-${tc.status==='active'?'a':'i'}`} style={{flexShrink:0}}>{tc.status || 'inactive'}</span>
          </div>
         );
        })}
        {getDcTcs(selDC).length === 0 && (
         <div className="amd-modal-info"><span>*</span><div><div className="amd-modal-iv">No Taluka Coordinators assigned yet</div><div className="amd-modal-il">Once TCs report to this DC, they will appear here.</div></div></div>
        )}
       </div>
      </div>      <div className="amd-modal-acts">
       <button className="amd-mbtn amd-mbtn-o"> Message DC</button>
       <button className="amd-mbtn amd-mbtn-p"> Call Now</button>
       <button className="amd-mbtn amd-mbtn-o"> View DC Dashboard</button>
      </div>
     </div>
    </div>
   )}

   {/* NOTIFICATIONS */}
   {showNotif&&(
    <>
     <div className="amd-notif-bk" onClick={()=>setShowNotif(false)}/>
     <div className="amd-notif">
      <div className="amd-notif-hd">
       <div className="amd-notif-t">Notifications</div>
       <button className="amd-modal-x" onClick={()=>setShowNotif(false)}>X</button>
      </div>
      {notifs.map(n=>(
       <div key={n.id} className="amd-nc" style={{opacity:n.read?0.55:1}} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,read:true}:x))}>
        <div className="amd-nc-ct">
         <div className={`amd-aico amd-aico-${aClass(n.type)}`}>{aIcon(n.type)}</div>
         <div><div className="amd-nc-t">{n.title}</div><div className="amd-nc-d">{n.desc}</div><div className="amd-nc-tm">{n.time}</div></div>
        </div>
       </div>
      ))}
     </div>
    </>
   )}

   {showLogoutConfirm && (
    <div className="amd-modal-bg" onClick={() => setShowLogoutConfirm(false)}>
     <div className="amd-modal amd-logout-modal" onClick={e => e.stopPropagation()}>
      <div className="amd-logout-top">
       <div className="amd-logout-chip"></div>
       <div className="amd-logout-title">Confirm Logout</div>
       <div className="amd-logout-sub">Leave the Area Manager dashboard with a clean, intentional sign out.</div>
      </div>
      <div className="amd-logout-body">
       <div className="amd-logout-copy">
        Are you sure you want to logout from your account? You will need to sign in again to access the AM dashboard and profile tools.
       </div>
       <div className="amd-logout-actions">
        <button className="amd-btn amd-btn-ghost" onClick={() => setShowLogoutConfirm(false)}>Stay Here</button>
        <button className="amd-btn amd-btn-danger" onClick={confirmLogout}>Yes, Logout</button>
       </div>
      </div>
     </div>
    </div>
   )}
  </div>
 );
};

export default AMDashboard;









