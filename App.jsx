import React, { useState, useEffect, useRef, Component } from "react";
import SCENARIOS_DB from "./scenarios.json";

// ───── localStorage shim (remplace window.storage de Claude artifact) ─────
if (typeof window !== "undefined" && !window.storage) {
  window.storage = {
    get: function(key) {
      try {
        var v = localStorage.getItem(key);
        return Promise.resolve(v === null ? null : { value: v });
      } catch(e) { return Promise.resolve(null); }
    },
    set: function(key, value) {
      try { localStorage.setItem(key, value); } catch(e) {}
      return Promise.resolve();
    },
    delete: function(key) {
      try { localStorage.removeItem(key); } catch(e) {}
      return Promise.resolve();
    }
  };
}

const sty=document.createElement("style");
sty.textContent=`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800;900&family=DM+Sans:wght@400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}body{background:#070b12;}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{transform:scale(0.7);opacity:0}60%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
.ai{animation:fadeIn 0.3s ease forwards;} .pop{animation:pop 0.5s ease forwards;}`;
document.head.appendChild(sty);
const C={bg:"#070b12",card:"#0f1923",card2:"#141f2e",border:"#1e2d3d",green:"#22c55e",blue:"#3b82f6",gold:"#fbbf24",red:"#ef4444",orange:"#f97316",purple:"#a78bfa",cyan:"#22d3ee",text:"#e8edf4",muted:"#6b7280",soft:"#94a3b8"};

// ═══════════════════════════════════════════
// LÉGENDES 2025/26
// ═══════════════════════════════════════════
var LEGENDS_DB=[
  {id:"L001",display:"T. Courtwas", full:"Thibaut Courtwas",  nick:"Le Mur de Bruxelles",      type:"LEGEND",   nat:"BE",pos:"GK", ovr:89,pot:89,age:33,val:35,pac:35,sho:15,pas:65,def:88,phy:83,club:"MDG"},
  {id:"L002",display:"A. Alissoni", full:"Allison Alissoni",  nick:"Il Santo di Pernambuco",   type:"LEGEND",   nat:"BR",pos:"GK", ovr:89,pot:89,age:32,val:40,pac:38,sho:15,pas:68,def:88,phy:79,club:"MRD"},
  {id:"L003",display:"G. Donnarummo",full:"Gigi Donnarummo", nick:"Il Gigante di Castellammare",type:"LEGEND",  nat:"IT",pos:"GK", ovr:88,pot:88,age:26,val:60,pac:40,sho:14,pas:64,def:87,phy:82,club:"PCF"},
  {id:"L004",display:"M. Maignano", full:"Mike Maignano",    nick:"Le Félino de Cayenne",      type:"LEGEND",   nat:"FR",pos:"GK", ovr:87,pot:87,age:29,val:55,pac:36,sho:13,pas:67,def:86,phy:81,club:"MIR"},
  {id:"L005",display:"D. Rayya",    full:"David Rayya",      nick:"La Pieuvre de Valence",     type:"LEGEND",   nat:"ES",pos:"GK", ovr:85,pot:85,age:29,val:45,pac:34,sho:12,pas:60,def:85,phy:78,club:"GUN"},
  {id:"L006",display:"M. Neüer",    full:"Manuel Neüer",     nick:"Der Sweeper-Keeper",        type:"LEGEND",   nat:"DE",pos:"GK", ovr:82,pot:82,age:39,val:8, pac:55,sho:12,pas:62,def:84,phy:74,club:"GDB"},
  {id:"L007",display:"V. Van Dijck",full:"Virgile Van Dijck",nick:"Le Titan de Rotterdam",     type:"LEGEND",   nat:"NL",pos:"CB", ovr:88,pot:88,age:33,val:50,pac:78,sho:60,pas:74,def:91,phy:87,club:"MRD"},
  {id:"L008",display:"R. Diàs",     full:"Ruben Diàs",       nick:"O Líder de Agualva",        type:"LEGEND",   nat:"PT",pos:"CB", ovr:88,pot:88,age:27,val:80,pac:72,sho:50,pas:70,def:90,phy:85,club:"MBL"},
  {id:"L009",display:"W. Salibà",   full:"William Salibà",   nick:"Le Roc de Bondy",           type:"LEGEND",   nat:"FR",pos:"CB", ovr:87,pot:91,age:24,val:90,pac:82,sho:48,pas:72,def:89,phy:84,club:"GUN"},
  {id:"L010",display:"M. Marquinhus",full:"Marco Marquinhus",nick:"Il Capitano de Rio",        type:"LEGEND",   nat:"BR",pos:"CB", ovr:87,pot:87,age:31,val:55,pac:74,sho:52,pas:75,def:89,phy:80,club:"PCF"},
  {id:"L011",display:"A. Bastonini",full:"Alessandro Bastonini",nick:"Il Muro di Cinisello",   type:"LEGEND",   nat:"IT",pos:"CB", ovr:86,pot:89,age:26,val:75,pac:70,sho:44,pas:76,def:87,phy:82,club:"MNI"},
  {id:"L012",display:"A. Rüdigero", full:"Antonio Rüdigero", nick:"Der Panzer von Berlin",     type:"LEGEND",   nat:"DE",pos:"CB", ovr:85,pot:85,age:32,val:40,pac:76,sho:50,pas:65,def:88,phy:89,club:"MDG"},
  {id:"L013",display:"K. Min-Jaek", full:"Kim Min-Jaek",     nick:"La Muraille de Séoul",      type:"LEGEND",   nat:"KR",pos:"CB", ovr:85,pot:86,age:28,val:60,pac:74,sho:48,pas:68,def:87,phy:86,club:"GDB"},
  {id:"L014",display:"R. Araùjo",   full:"Ronald Araùjo",    nick:"El Toro de Florida",        type:"LEGEND",   nat:"UR",pos:"CB", ovr:84,pot:86,age:25,val:70,pac:80,sho:52,pas:62,def:86,phy:90,club:"CAT"},
  {id:"L015",display:"T. Alexandros",full:"Trent Alexandros",nick:"Le Maestro de Liverpool",   type:"LEGEND",   nat:"EN",pos:"RB", ovr:87,pot:90,age:26,val:100,pac:80,sho:72,pas:92,def:78,phy:72,club:"MRD"},
  {id:"L016",display:"A. Hakimio",  full:"Achraf Hakimio",   nick:"Le Rocket du Maghreb",      type:"LEGEND",   nat:"MA",pos:"RB", ovr:87,pot:87,age:26,val:80,pac:96,sho:75,pas:80,def:78,phy:72,club:"PCF"},
  {id:"L017",display:"T. Hernandès",full:"Theo Hernandès",   nick:"L'Express de Marseille",    type:"LEGEND",   nat:"FR",pos:"LB", ovr:87,pot:87,age:27,val:80,pac:92,sho:72,pas:78,def:80,phy:76,club:"MIR"},
  {id:"L018",display:"A. Davièz",   full:"Alphonse Davièz",  nick:"Le Sprinter de Vancouver",  type:"LEGEND",   nat:"CA",pos:"LB", ovr:87,pot:88,age:24,val:80,pac:97,sho:62,pas:80,def:80,phy:72,club:"GDB"},
  {id:"L019",display:"R. Cascada",  full:"Rodrigo Cascada",  nick:"Le Métronome de Manchester",type:"LEGEND",   nat:"ES",pos:"CDM",ovr:91,pot:91,age:28,val:130,pac:72,sho:68,pas:89,def:90,phy:87,club:"MBL"},
  {id:"L020",display:"D. Ryce",     full:"Declan Ryce",      nick:"Le Bulldozer de Reading",   type:"LEGEND",   nat:"EN",pos:"CDM",ovr:86,pot:87,age:26,val:90,pac:75,sho:65,pas:84,def:87,phy:86,club:"GUN"},
  {id:"L021",display:"E. Camavingo",full:"Eduardo Camavingo",nick:"Le Phénomène de Stains",    type:"LEGEND",   nat:"FR",pos:"CDM",ovr:83,pot:89,age:22,val:80,pac:84,sho:58,pas:80,def:82,phy:78,club:"MDG"},
  {id:"L022",display:"K. De Bruyn", full:"Kevin De Bruyn",   nick:"Le Cerveau de Gand",        type:"LEGEND",   nat:"BE",pos:"CM", ovr:88,pot:88,age:34,val:45,pac:74,sho:84,pas:92,def:63,phy:76,club:"NAP"},
  {id:"L023",display:"J. Bellingam",full:"Jude Bellingam",   nick:"Le Prince de Birmingham",   type:"LEGEND",   nat:"EN",pos:"CM", ovr:89,pot:93,age:21,val:180,pac:82,sho:85,pas:87,def:76,phy:84,club:"MDG"},
  {id:"L024",display:"F. Valverdo", full:"Federico Valverdo",nick:"El Tractor de Montevideo",  type:"LEGEND",   nat:"UR",pos:"CM", ovr:88,pot:90,age:26,val:120,pac:86,sho:82,pas:86,def:76,phy:88,club:"MDG"},
  {id:"L025",display:"J. Musiallo", full:"Jamal Musiallo",   nick:"Der Zauberer von München",  type:"LEGEND",   nat:"DE",pos:"CM", ovr:87,pot:92,age:22,val:150,pac:88,sho:80,pas:84,def:62,phy:72,club:"GDB"},
  {id:"L026",display:"P. Pedrini",  full:"Pedro Pedrini",    nick:"El Diamante de Santa Eulàlia",type:"LEGEND", nat:"ES",pos:"CM", ovr:87,pot:91,age:22,val:130,pac:74,sho:72,pas:89,def:72,phy:68,club:"CAT"},
  {id:"L027",display:"F. Wirtzmann",full:"Florian Wirtzmann",nick:"Die Rakete von Pulheim",    type:"LEGEND",   nat:"DE",pos:"CM", ovr:88,pot:93,age:22,val:140,pac:84,sho:84,pas:87,def:62,phy:74,club:"LVK"},
  {id:"L028",display:"M. Ødegaardi",full:"Martin Ødegaardi", nick:"Le Viking d'Oslo",          type:"LEGEND",   nat:"NO",pos:"CM", ovr:88,pot:88,age:26,val:100,pac:78,sho:82,pas:91,def:60,phy:72,club:"GUN"},
  {id:"L029",display:"B. Fernandès",full:"Bruno Fernandès",  nick:"O Capitão de Guimarães",    type:"LEGEND",   nat:"PT",pos:"CM", ovr:85,pot:85,age:30,val:60,pac:74,sho:83,pas:88,def:60,phy:72,club:"MRG"},
  {id:"L030",display:"G. Gavinez",  full:"Gavin Gavinez",    nick:"La Furia de Rota",          type:"LEGEND",   nat:"ES",pos:"CM", ovr:84,pot:88,age:20,val:100,pac:76,sho:70,pas:86,def:75,phy:76,club:"CAT"},
  {id:"L031",display:"L. Modricco", full:"Luca Modricco",    nick:"Il Maestro di Zadar",       type:"LEGEND",   nat:"HR",pos:"CM", ovr:85,pot:85,age:39,val:10,pac:74,sho:76,pas:90,def:72,phy:70,club:"MDG"},
  {id:"L032",display:"L. Mezi",     full:"Leonel Mezi",      nick:"La Puce de Rosario",        type:"LEGEND",   nat:"AR",pos:"CAM",ovr:88,pot:88,age:38,val:20,pac:68,sho:85,pas:92,def:30,phy:60,club:"FREE"},
  {id:"L033",display:"P. Folden",   full:"Phil Folden",      nick:"Le Génie de Stockport",     type:"LEGEND",   nat:"EN",pos:"CAM",ovr:87,pot:90,age:25,val:110,pac:82,sho:83,pas:88,def:52,phy:72,club:"MBL"},
  {id:"L034",display:"A. Grièzeman",full:"Antoine Grièzeman",nick:"Le Gentleman de Mâcon",     type:"LEGEND",   nat:"FR",pos:"CAM",ovr:84,pot:84,age:34,val:20,pac:74,sho:84,pas:82,def:52,phy:72,club:"FREE"},
  {id:"L035",display:"V. Juniorès", full:"Viniciel Juniorès",nick:"O Bruxo de São Gonçalo",    type:"LEGEND",   nat:"BR",pos:"LW", ovr:90,pot:94,age:24,val:200,pac:95,sho:84,pas:80,def:29,phy:72,club:"MDG"},
  {id:"L036",display:"R. Raphinno", full:"Rafael Raphinno",  nick:"O Sorriso da Bahia",        type:"LEGEND",   nat:"BR",pos:"LW", ovr:85,pot:85,age:28,val:60,pac:90,sho:80,pas:78,def:38,phy:72,club:"CAT"},
  {id:"L037",display:"L. Sanée",    full:"Leroy Sanée",      nick:"Der Blitz von Essen",       type:"LEGEND",   nat:"DE",pos:"LW", ovr:84,pot:84,age:29,val:40,pac:93,sho:80,pas:76,def:34,phy:70,club:"GDB"},
  {id:"L038",display:"C. Nkunko",   full:"Chris Nkunko",     nick:"Le Bijou de Lagny",         type:"LEGEND",   nat:"FR",pos:"LW", ovr:83,pot:85,age:27,val:55,pac:88,sho:78,pas:76,def:38,phy:70,club:"CHE"},
  {id:"L039",display:"M. Sallah",   full:"Mohamed Sallah",   nick:"Le Pharaon de Nagrig",      type:"LEGEND",   nat:"EG",pos:"RW", ovr:88,pot:88,age:33,val:50,pac:93,sho:86,pas:82,def:42,phy:77,club:"MRD"},
  {id:"L040",display:"B. Sakha",    full:"Bukayo Sakha",     nick:"Le Trésor d'Ealing",        type:"LEGEND",   nat:"EN",pos:"RW", ovr:87,pot:91,age:23,val:140,pac:88,sho:83,pas:84,def:52,phy:72,club:"GUN"},
  {id:"L041",display:"L. Yamallo",  full:"Lamine Yamallo",   nick:"L'Enfant Prodige de Barcelone",type:"WONDERKID",nat:"ES",pos:"RW",ovr:87,pot:97,age:18,val:200,pac:92,sho:82,pas:82,def:40,phy:68,club:"CAT"},
  {id:"L042",display:"K. Kvaratski",full:"Khvicha Kvaratski",nick:"Le Sorcier de Tbilissi",    type:"LEGEND",   nat:"GE",pos:"RW", ovr:87,pot:90,age:24,val:120,pac:88,sho:82,pas:80,def:38,phy:72,club:"NAP"},
  {id:"L043",display:"B. Silvàa",   full:"Bernardo Silvàa",  nick:"O Pequeno Principado",      type:"LEGEND",   nat:"PT",pos:"RW", ovr:87,pot:87,age:30,val:80,pac:82,sho:80,pas:87,def:56,phy:72,club:"MBL"},
  {id:"L044",display:"O. Dembéllo", full:"Ousmane Dembéllo", nick:"Le Sprinter de Sédhiou",    type:"LEGEND",   nat:"FR",pos:"RW", ovr:85,pot:85,age:28,val:60,pac:97,sho:80,pas:76,def:38,phy:68,club:"PCF"},
  {id:"L045",display:"N. Williamson",full:"Nico Williamson", nick:"El Flaco de Pamplona",      type:"LEGEND",   nat:"ES",pos:"RW", ovr:84,pot:90,age:22,val:100,pac:90,sho:78,pas:76,def:38,phy:68,club:"ATH"},
  {id:"L046",display:"K. Flambé",   full:"Kylian Flambé",    nick:"Le Prodige de Bondy",       type:"LEGEND",   nat:"FR",pos:"ST", ovr:91,pot:92,age:26,val:175,pac:97,sho:89,pas:82,def:36,phy:78,club:"MDG"},
  {id:"L047",display:"E. Haalung",  full:"Erling Haalung",   nick:"Le Cyborg de Bryne",        type:"LEGEND",   nat:"NO",pos:"ST", ovr:92,pot:95,age:25,val:200,pac:89,sho:95,pas:65,def:44,phy:93,club:"MBL"},
  {id:"L048",display:"H. Kayne",    full:"Harry Kayne",      nick:"Le Renard de Walthamstow",  type:"LEGEND",   nat:"EN",pos:"ST", ovr:88,pot:88,age:31,val:80,pac:70,sho:93,pas:83,def:44,phy:82,club:"GDB"},
  {id:"L049",display:"L. Martiniez",full:"Lautaro Martiniez",nick:"Il Toro de Bahía Blanca",   type:"LEGEND",   nat:"AR",pos:"ST", ovr:87,pot:88,age:27,val:110,pac:74,sho:89,pas:78,def:44,phy:82,club:"MNI"},
  {id:"L050",display:"V. Osimheno", full:"Victor Osimheno",  nick:"La Fusée de Kano",          type:"LEGEND",   nat:"NG",pos:"ST", ovr:87,pot:87,age:26,val:90,pac:90,sho:88,pas:70,def:38,phy:88,club:"NAP"},
  {id:"L051",display:"J. Alvarès",  full:"Julián Alvarès",   nick:"L'Araignée de Calchín",     type:"LEGEND",   nat:"AR",pos:"ST", ovr:85,pot:87,age:25,val:90,pac:80,sho:86,pas:80,def:44,phy:78,club:"MBL"},
  {id:"L052",display:"R. Lewandoz", full:"Roberto Lewandoz", nick:"Der Bomber de Varsovie",    type:"LEGEND",   nat:"PL",pos:"ST", ovr:83,pot:83,age:36,val:12,pac:70,sho:90,pas:73,def:40,phy:78,club:"CAT"},
  {id:"L053",display:"D. Nuñezio",  full:"Darwin Nuñezio",   nick:"L'Ouragan d'Artigas",       type:"LEGEND",   nat:"UR",pos:"ST", ovr:83,pot:86,age:25,val:70,pac:92,sho:84,pas:66,def:40,phy:86,club:"MRD"},
  {id:"L054",display:"K. Benzari",  full:"Karim Benzari",    nick:"Le Stratège de La Duchère", type:"LEGEND",   nat:"FR",pos:"ST", ovr:80,pot:80,age:37,val:5, pac:65,sho:85,pas:82,def:40,phy:72,club:"FREE"},
  {id:"L055",display:"W. Zairy",    full:"Warren Zairy",     nick:"Le Pur Produit du Centre",  type:"WONDERKID",nat:"FR",pos:"CM", ovr:80,pot:90,age:18,val:60,pac:80,sho:70,pas:83,def:70,phy:74,club:"PCF"},
  {id:"L056",display:"P. Cubarsi",  full:"Pau Cubarsi",      nick:"El Diamant de Teià",        type:"WONDERKID",nat:"ES",pos:"CB", ovr:80,pot:89,age:18,val:50,pac:78,sho:44,pas:74,def:84,phy:78,club:"CAT"},
];

// ═══════════════════════════════════════════
// LEAGUES
// ═══════════════════════════════════════════
var LEAGUES=[
  {id:"pl",  name:"Premier League",flag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",country:"England",matchdays:38,nat:"en",teams:[
    {id:"MBL",name:"Manchester Bleu",       real:"Manchester City",   short:"MBL",tier:5,budget:200,badge:"🔵⭐"},
    {id:"MRD",name:"Les Rouges de Mersey",  real:"Liverpool",         short:"MRD",tier:5,budget:180,badge:"🔴⚡"},
    {id:"GUN",name:"Woolwich Gunners FC",   real:"Arsenal",           short:"GUN",tier:5,budget:170,badge:"🔴💣"},
    {id:"CHE",name:"London Blues FC",       real:"Chelsea",           short:"CHE",tier:4,budget:145,badge:"🔵👑"},
    {id:"MRG",name:"Manchester Rouge",      real:"Man. United",       short:"MRG",tier:4,budget:130,badge:"🔴😈"},
    {id:"NCL",name:"Newcastle Magpies FC",  real:"Newcastle",         short:"NCL",tier:4,budget:120,badge:"⚫🤍"},
    {id:"AVL",name:"Villa Park Claret FC",  real:"Aston Villa",       short:"AVL",tier:4,budget:115,badge:"🟣🦁"},
    {id:"SPR",name:"North London Spurs FC", real:"Tottenham",         short:"SPR",tier:4,budget:110,badge:"⚪🐓"},
    {id:"BHT",name:"Brighton Seagulls FC",  real:"Brighton",          short:"BHT",tier:3,budget:80, badge:"🔵🦅"},
    {id:"FUL",name:"Fulham Cottagers FC",   real:"Fulham",            short:"FUL",tier:3,budget:70, badge:"⚪🌊"},
    {id:"BFD",name:"Brentford Bees FC",     real:"Brentford",         short:"BFD",tier:3,budget:65, badge:"🟡🐝"},
    {id:"CPL",name:"South London Eagles",   real:"Crystal Palace",    short:"CPL",tier:3,budget:62, badge:"🔴🦅"},
    {id:"NFF",name:"Forest of Nottingham",  real:"Nott'm Forest",     short:"NFF",tier:3,budget:68, badge:"🔴🌲"},
    {id:"WHU",name:"East London Hammers",   real:"West Ham",          short:"WHU",tier:3,budget:65, badge:"🔴🔨"},
    {id:"BOU",name:"Dorset Cherries FC",    real:"Bournemouth",       short:"BOU",tier:2,budget:55, badge:"🔴🍒"},
    {id:"EVE",name:"The Toffees of Mersey", real:"Everton",           short:"EVE",tier:2,budget:50, badge:"🔵🍬"},
    {id:"WOL",name:"Wolverhampton Pack FC", real:"Wolves",            short:"WOL",tier:2,budget:48, badge:"🟡🐺"},
    {id:"BUR",name:"Lancashire Clarets FC", real:"Burnley",           short:"BUR",tier:1,budget:28, badge:"🟣🔥"},
    {id:"LEE",name:"Yorkshire Whites FC",   real:"Leeds Utd",         short:"LEE",tier:1,budget:35, badge:"⚪🌹"},
    {id:"SUN",name:"Wearside Reds FC",      real:"Sunderland",        short:"SUN",tier:1,budget:26, badge:"🔴⚓"},
  ]},
  {id:"liga",name:"La Liga",flag:"🇪🇸",country:"Spain",matchdays:38,nat:"es",teams:[
    {id:"MDG",name:"Madrid Galácticos",     real:"Real Madrid",       short:"MDG",tier:5,budget:250,badge:"⚪👑"},
    {id:"CAT",name:"FC Catalonia",          real:"Barcelona",         short:"CAT",tier:5,budget:220,badge:"🔵🔴"},
    {id:"ATL",name:"Atlético de la Capital",real:"Atlético Madrid",   short:"ATL",tier:4,budget:150,badge:"🔴⚪"},
    {id:"ATH",name:"Athletic Euskadi FC",   real:"Athletic Bilbao",   short:"ATH",tier:4,budget:90, badge:"🔴⚪"},
    {id:"VIL",name:"Yellow Submarine FC",   real:"Villarreal",        short:"VIL",tier:4,budget:85, badge:"🟡⚫"},
    {id:"RSO",name:"San Sebastián FC",      real:"Real Sociedad",     short:"RSO",tier:4,budget:80, badge:"🔵⚪"},
    {id:"BTI",name:"Betis Andalucía FC",    real:"Real Betis",        short:"BTI",tier:3,budget:72, badge:"🟢⚪"},
    {id:"SEV",name:"FC Séville Andaluz",    real:"Sevilla",           short:"SEV",tier:3,budget:70, badge:"⚪🔴"},
    {id:"GIR",name:"Girona Catalunya FC",   real:"Girona",            short:"GIR",tier:3,budget:65, badge:"🔴⚪"},
    {id:"VLC",name:"Valencia Mestalla FC",  real:"Valencia",          short:"VLC",tier:3,budget:62, badge:"🟠⚫"},
    {id:"CEL",name:"Celta Galicia FC",      real:"Celta Vigo",        short:"CEL",tier:2,budget:52, badge:"🔵⚪"},
    {id:"RAY",name:"Vallecas Rayo FC",      real:"Rayo Vallecano",    short:"RAY",tier:2,budget:40, badge:"🔴⚪"},
    {id:"OSA",name:"Pamplona Roja FC",      real:"Osasuna",           short:"OSA",tier:2,budget:38, badge:"🔴🔵"},
    {id:"GET",name:"Getafe Sur FC",         real:"Getafe",            short:"GET",tier:2,budget:36, badge:"🔵⚪"},
    {id:"ESP",name:"RCD Español FC",        real:"Espanyol",          short:"ESP",tier:2,budget:45, badge:"🔵⚪"},
    {id:"MAL",name:"Mallorca Ilhas FC",     real:"Mallorca",          short:"MAL",tier:2,budget:40, badge:"🔴⚫"},
    {id:"LPA",name:"Las Palmas Canarias",   real:"Las Palmas",        short:"LPA",tier:2,budget:32, badge:"🟡🔵"},
    {id:"LEG",name:"Leganés Sur FC",        real:"Leganés",           short:"LEG",tier:1,budget:24, badge:"🔵⚪"},
    {id:"ALA",name:"Alavés Vitoriana FC",   real:"Alavés",            short:"ALA",tier:1,budget:22, badge:"🔵⚪"},
    {id:"VLL",name:"Valladolid Castilla",   real:"Valladolid",        short:"VLL",tier:1,budget:20, badge:"🟣⚪"},
  ]},
  {id:"bund",name:"Bundesliga",flag:"🇩🇪",country:"Germany",matchdays:34,nat:"de",teams:[
    {id:"GDB",name:"Les Géants de Bavière", real:"Bayern München",    short:"GDB",tier:5,budget:230,badge:"🔴⭐"},
    {id:"LVK",name:"Leverkusen Werkself",   real:"B. Leverkusen",     short:"LVK",tier:5,budget:180,badge:"🔴⚫"},
    {id:"BVB",name:"Dortmund Jaune-Noir",   real:"B. Dortmund",       short:"BVB",tier:4,budget:160,badge:"🟡⚫"},
    {id:"RBL",name:"Leipzig Red Bulls FC",  real:"RB Leipzig",        short:"RBL",tier:4,budget:150,badge:"🔴⚪"},
    {id:"VFB",name:"Stuttgart Schwaben FC", real:"VfB Stuttgart",     short:"VFB",tier:4,budget:110,badge:"🔴⚪"},
    {id:"SGE",name:"Frankfurt Adler FC",    real:"Ein. Frankfurt",    short:"SGE",tier:3,budget:90, badge:"🔴🦅"},
    {id:"WOB",name:"Wolfsburg Wölfe FC",    real:"VfL Wolfsburg",     short:"WOB",tier:3,budget:80, badge:"🟢⚪"},
    {id:"BMG",name:"Gladbach Fohlen FC",    real:"B. M'gladbach",     short:"BMG",tier:3,budget:75, badge:"🟢⚪"},
    {id:"SVW",name:"Bremen Grün-Weiß FC",   real:"Werder Bremen",     short:"SVW",tier:3,budget:70, badge:"🟢⚪"},
    {id:"SCF",name:"Freiburg Breisgau FC",  real:"SC Freiburg",       short:"SCF",tier:3,budget:65, badge:"🔴⚪"},
    {id:"FCA",name:"Augsburg Fuggerei FC",  real:"FC Augsburg",       short:"FCA",tier:2,budget:50, badge:"🔴🟢"},
    {id:"M05",name:"Mainz Rheingold FC",    real:"1. FSV Mainz 05",   short:"M05",tier:2,budget:48, badge:"🔴⚪"},
    {id:"TSG",name:"Hoffenheim Village FC", real:"TSG Hoffenheim",    short:"TSG",tier:2,budget:50, badge:"🔵⚪"},
    {id:"FCH",name:"Heidenheim Löwen FC",   real:"FC Heidenheim",     short:"FCH",tier:2,budget:35, badge:"🔴⚪"},
    {id:"FCU",name:"Berlin Eisen FC",       real:"1. FC Union Berlin",short:"FCU",tier:2,budget:42, badge:"🔴⚪"},
    {id:"STP",name:"Hamburg Piraten FC",    real:"FC St. Pauli",      short:"STP",tier:2,budget:38, badge:"🤎💀"},
    {id:"HSV",name:"Hamburger Hanseaten",   real:"Hamburger SV",      short:"HSV",tier:2,budget:45, badge:"💙⚪"},
    {id:"KOE",name:"Köln Geißböcke FC",     real:"1. FC Köln",        short:"KOE",tier:1,budget:30, badge:"⚪🐐"},
  ]},
  {id:"seria",name:"Serie A",flag:"🇮🇹",country:"Italy",matchdays:38,nat:"it",teams:[
    {id:"MNI",name:"Milano Nerazzurri",     real:"Inter Milan",   short:"MNI",tier:5,budget:200,badge:"🔵⚫"},
    {id:"NAP",name:"Napoli Azzurri FC",     real:"Napoli",        short:"NAP",tier:5,budget:175,badge:"🔵⭐"},
    {id:"JUV",name:"Turin Bianconeri",      real:"Juventus",      short:"JUV",tier:5,budget:180,badge:"⚫⚪"},
    {id:"MIR",name:"Milano Rossoneri",      real:"AC Milan",      short:"MIR",tier:5,budget:165,badge:"🔴⚫"},
    {id:"ROM",name:"AS Roma Capitale FC",   real:"Roma",          short:"ROM",tier:4,budget:130,badge:"🟡🔴"},
    {id:"COM",name:"Como Lariani FC",       real:"Como",          short:"COM",tier:4,budget:110,badge:"🔵⚪"},
    {id:"ATA",name:"Bergamo Dea FC",        real:"Atalanta",      short:"ATA",tier:4,budget:120,badge:"🔵⚫"},
    {id:"LAZ",name:"Roma Aquile FC",        real:"Lazio",         short:"LAZ",tier:4,budget:105,badge:"🔵⚪"},
    {id:"BOL",name:"Bologna Rossoblu FC",   real:"Bologna",       short:"BOL",tier:3,budget:75, badge:"🔴🔵"},
    {id:"UDI",name:"Udinese Friuli FC",     real:"Udinese",       short:"UDI",tier:3,budget:65, badge:"⚪⚫"},
    {id:"SAS",name:"Sassuolo Neroverdi",    real:"Sassuolo",      short:"SAS",tier:3,budget:60, badge:"🟢⚫"},
    {id:"FIO",name:"Firenze Viola FC",      real:"Fiorentina",    short:"FIO",tier:3,budget:70, badge:"🟣⚪"},
    {id:"TOR",name:"Torino Granata FC",     real:"Torino",        short:"TOR",tier:3,budget:62, badge:"🔴⚪"},
    {id:"GEN",name:"Genova Rossoblu FC",    real:"Genoa",         short:"GEN",tier:2,budget:50, badge:"🔴🔵"},
    {id:"PAR",name:"Parma Ducale FC",       real:"Parma",         short:"PAR",tier:2,budget:45, badge:"🟡🔵"},
    {id:"CAG",name:"Cagliari Isolani FC",   real:"Cagliari",      short:"CAG",tier:2,budget:40, badge:"🔴🔵"},
    {id:"LEC",name:"Lecce Salento FC",      real:"Lecce",         short:"LEC",tier:2,budget:35, badge:"🔴🟡"},
    {id:"CRE",name:"Cremona Grigiorossi",   real:"Cremonese",     short:"CRE",tier:1,budget:25, badge:"🔴⚪"},
    {id:"VER",name:"Verona Scaligeri FC",   real:"Hellas Verona", short:"VER",tier:1,budget:28, badge:"🟡🔵"},
    {id:"PIS",name:"Pisa Torre FC",         real:"Pisa",          short:"PIS",tier:1,budget:22, badge:"🔵⚫"},
  ]},
  {id:"l1",name:"Ligue 1",flag:"🇫🇷",country:"France",matchdays:34,nat:"fr",teams:[
    {id:"PCF",name:"Paris Capital FC",      real:"Paris SG",      short:"PCF",tier:5,budget:220,badge:"🔵🔴"},
    {id:"MRS",name:"Olympique Phocéens",    real:"Marseille",     short:"MRS",tier:4,budget:90, badge:"🤍💙"},
    {id:"MCO",name:"Principauté FC",        real:"Monaco",        short:"MCO",tier:4,budget:120,badge:"🔴⚪"},
    {id:"OLY",name:"Olympique de la Soie",  real:"Lyon",          short:"OLY",tier:4,budget:80, badge:"🔴🔵"},
    {id:"LOC",name:"Lille Nord FC",         real:"Lille",         short:"LOC",tier:3,budget:72, badge:"🔴⚪"},
    {id:"NIC",name:"Nice Côte d'Azur FC",   real:"Nice",          short:"NIC",tier:3,budget:70, badge:"🔴⚫"},
    {id:"LNS",name:"Lens Sang-et-Or FC",    real:"Lens",          short:"LNS",tier:3,budget:55, badge:"🟡🔴"},
    {id:"REN",name:"Rennes Bretagne FC",    real:"Rennes",        short:"REN",tier:3,budget:50, badge:"⚫🔴"},
    {id:"BRS",name:"Brest Finistère FC",    real:"Brest",         short:"BRS",tier:2,budget:42, badge:"🔴⚪"},
    {id:"TOU",name:"Toulouse Violets FC",   real:"Toulouse",      short:"TOU",tier:2,budget:40, badge:"🟣⚪"},
    {id:"NAN",name:"Nantes Canaris FC",     real:"Nantes",        short:"NAN",tier:2,budget:38, badge:"🟡🟢"},
    {id:"STR",name:"Strasbourg Alsace FC",  real:"Strasbourg",    short:"STR",tier:2,budget:36, badge:"🔵⚪"},
    {id:"LHV",name:"Havre Normands FC",     real:"Le Havre",      short:"LHV",tier:2,budget:30, badge:"🔵⚪"},
    {id:"AUX",name:"Auxerre Bourgogne FC",  real:"Auxerre",       short:"AUX",tier:2,budget:28, badge:"🔵⚪"},
    {id:"ANG",name:"Angers Loire FC",       real:"Angers",        short:"ANG",tier:2,budget:26, badge:"⚫⚪"},
    {id:"LOR",name:"Lorient Merlus FC",     real:"Lorient",       short:"LOR",tier:1,budget:22, badge:"🟠⚪"},
    {id:"PRS",name:"Paris Rive Gauche FC",  real:"Paris FC",      short:"PRS",tier:1,budget:20, badge:"🔵⚪"},
    {id:"MET",name:"Metz Grenats FC",       real:"Metz",          short:"MET",tier:1,budget:18, badge:"🔴⚪"},
  ]},
];
var FORM_SLOTS={
  "4-3-3":[{pos:"GK",x:50,y:88,compat:[]},{pos:"RB",x:83,y:72,compat:["CB","RM","RW"]},{pos:"CB",x:63,y:72,compat:["CDM","LB","RB"]},{pos:"CB",x:37,y:72,compat:["CDM","LB","RB"]},{pos:"LB",x:17,y:72,compat:["CB","LM","LW"]},{pos:"CM",x:22,y:50,compat:["CDM","CAM","LM"]},{pos:"CM",x:50,y:50,compat:["CDM","CAM"]},{pos:"CM",x:78,y:50,compat:["CDM","CAM","RM"]},{pos:"LW",x:12,y:25,compat:["LM","ST","CAM"]},{pos:"ST",x:50,y:17,compat:["CAM","LW","RW"]},{pos:"RW",x:88,y:25,compat:["RM","ST","CAM"]}],
  "4-4-2":[{pos:"GK",x:50,y:88,compat:[]},{pos:"RB",x:83,y:72,compat:["CB","RW"]},{pos:"CB",x:63,y:72,compat:["CDM"]},{pos:"CB",x:37,y:72,compat:["CDM"]},{pos:"LB",x:17,y:72,compat:["CB","LW"]},{pos:"RM",x:83,y:50,compat:["RW","RB","CM"]},{pos:"CM",x:61,y:50,compat:["CDM","CAM"]},{pos:"CM",x:39,y:50,compat:["CDM","CAM"]},{pos:"LM",x:17,y:50,compat:["LW","LB","CM"]},{pos:"ST",x:63,y:20,compat:["CAM","RW"]},{pos:"ST",x:37,y:20,compat:["CAM","LW"]}],
  "4-2-3-1":[{pos:"GK",x:50,y:88,compat:[]},{pos:"RB",x:83,y:72,compat:["CB","RM"]},{pos:"CB",x:63,y:72,compat:["CDM"]},{pos:"CB",x:37,y:72,compat:["CDM"]},{pos:"LB",x:17,y:72,compat:["CB","LM"]},{pos:"CDM",x:61,y:58,compat:["CM","CB"]},{pos:"CDM",x:39,y:58,compat:["CM","CB"]},{pos:"RW",x:80,y:37,compat:["RM","CM","ST"]},{pos:"CAM",x:50,y:37,compat:["CM","ST"]},{pos:"LW",x:20,y:37,compat:["LM","CM","ST"]},{pos:"ST",x:50,y:18,compat:["CAM","RW","LW"]}],
  "3-5-2":[{pos:"GK",x:50,y:88,compat:[]},{pos:"CB",x:22,y:72,compat:["LB","CDM"]},{pos:"CB",x:50,y:72,compat:["CDM"]},{pos:"CB",x:78,y:72,compat:["RB","CDM"]},{pos:"LM",x:8,y:50,compat:["LB","LW","CM"]},{pos:"CM",x:28,y:52,compat:["CDM","CAM"]},{pos:"CM",x:50,y:52,compat:["CDM","CAM"]},{pos:"CM",x:72,y:52,compat:["CDM","CAM"]},{pos:"RM",x:92,y:50,compat:["RB","RW","CM"]},{pos:"ST",x:63,y:20,compat:["CAM","RW"]},{pos:"ST",x:37,y:20,compat:["CAM","LW"]}],
};

// ═══════════════════════════════════════════
// PLAYER GENERATION — now includes goals, assists, injury
// ═══════════════════════════════════════════
var POS_BASE={GK:{pac:45,sho:25,pas:50,def:75,phy:65,w:[0,0,1,5,4]},CB:{pac:50,sho:35,pas:55,def:80,phy:70,w:[1,1,2,6,3]},LB:{pac:65,sho:45,pas:60,def:65,phy:60,w:[2,1,3,4,2]},RB:{pac:65,sho:45,pas:60,def:65,phy:60,w:[2,1,3,4,2]},CDM:{pac:55,sho:50,pas:65,def:70,phy:65,w:[1,2,3,4,2]},CM:{pac:60,sho:55,pas:70,def:60,phy:60,w:[1,2,4,2,2]},CAM:{pac:65,sho:65,pas:75,def:40,phy:50,w:[1,3,5,1,2]},LM:{pac:70,sho:55,pas:60,def:50,phy:55,w:[2,2,3,1,2]},RM:{pac:70,sho:55,pas:60,def:50,phy:55,w:[2,2,3,1,2]},LW:{pac:75,sho:65,pas:60,def:35,phy:45,w:[3,3,2,1,1]},RW:{pac:75,sho:65,pas:60,def:35,phy:45,w:[3,3,2,1,1]},ST:{pac:65,sho:80,pas:55,def:30,phy:65,w:[2,6,1,0,2]}};
var SQUAD_TPL=["GK","GK","GK","CB","CB","CB","CB","LB","LB","RB","RB","CDM","CDM","CM","CM","CM","CM","CAM","LM","RM","LW","RW","ST","ST","ST"];
var NAMES={en:{fn:["Jack","Harry","James","Oliver","Liam","Aaron","Ryan","Scott","Luke","Ben","Tom","Callum","Josh","Kyle","Danny"],ln:["Smith","Jones","Williams","Taylor","Brown","Evans","Wilson","Roberts","Walker","Wright","Hill","Clarke","Mitchell","Turner","Cooper"]},es:{fn:["Carlos","Miguel","Pedro","Diego","Alejandro","Sergio","Raúl","Javier","Marcos","Lucas","Pablo","Álvaro","Iker","Adrián","Borja"],ln:["García","Rodríguez","López","Sánchez","Fernández","Martínez","Gómez","Torres","Jiménez","Díaz","Moreno","Álvarez","Ruiz","Navarro","Castillo"]},de:{fn:["Thomas","Florian","Lukas","Felix","Moritz","Leon","Max","Philipp","Lars","Sven","Stefan","Nico","Dennis","Tobias","Markus"],ln:["Müller","Schmidt","Schneider","Fischer","Weber","Wagner","Becker","Schulz","Koch","Richter","Bauer","Klein","Wolf","Braun","Werner"]},it:{fn:["Marco","Luca","Lorenzo","Matteo","Alessandro","Francesco","Andrea","Davide","Simone","Federico","Alberto","Nicola","Antonio","Stefano","Roberto"],ln:["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Mancini"]},fr:{fn:["Lucas","Hugo","Théo","Tom","Axel","Marcus","Antoine","Romain","Nico","Mohamed","Youssef","Amine","Dylan","Maxime","Kevin"],ln:["Martin","Bernard","Dupont","Moreau","Simon","Laurent","Michel","Bertrand","Roux","Thomas","Girard","Bonnet","Diallo","Touré","Camara"]}};
var _pid=0;
function rng(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function rName(nat){var p=NAMES[nat]||NAMES.en;return pick(p.fn)+" "+pick(p.ln);}
function newStats(){return{goals:0,assists:0,matchesPlayed:0,injuredFor:0};}
function makePlayer(pos,tier,nat){
  var b=POS_BASE[pos]||POS_BASE.CM;
  // ~10% chance of being a young wonderkid (low ovr but high potential)
  var isWonder=Math.random()<0.10;
  var age=isWonder?rng(16,19):rng(20,33);
  // Tier-based boost: tier 1 = -3, tier 5 = +12 (on the base values)
  var tierBoost=(tier-3)*3.5;
  // Wonderkids start LOW but will grow
  var wonderPenalty=isWonder?-12:0;
  function s(v){return Math.max(30,Math.min(94,Math.round(v+tierBoost+wonderPenalty+rng(-4,8))));}
  var pac=s(b.pac),sho=s(b.sho),pas=s(b.pas),def=s(b.def),phy=s(b.phy);
  var wT=b.w.reduce(function(a,x){return a+x;},0);
  var ovr=Math.round([pac,sho,pas,def,phy].reduce(function(a,v,i){return a+v*b.w[i];},0)/wT);
  // Potential: wonderkids get +12 to +20, regular +0 to +6
  var pot=isWonder?Math.min(95,ovr+rng(12,20)):Math.min(95,ovr+rng(0,6));
  return Object.assign({id:"p"+(++_pid),name:rName(nat),position:pos,age:age,pac:pac,sho:sho,pas:pas,def:def,phy:phy,ovr:ovr,pot:pot,value:Math.max(50000,Math.round(Math.pow((ovr-40)/10,3)*500000)),wage:Math.round(ovr*ovr*40),morale:rng(55,100),form:rng(70,95),contractYears:rng(1,4),trainBoost:0,type:isWonder?"WONDERKID":"REGULAR",isLegend:false,nat:nat},newStats());
}
function legendToPlayer(l){
  return Object.assign({id:l.id,name:l.full,display:l.display,nick:l.nick,nat:l.nat,position:l.pos,age:l.age,pac:l.pac,sho:l.sho,pas:l.pas,def:l.def,phy:l.phy,ovr:l.ovr,pot:l.pot,value:l.val*1000000,wage:Math.round(l.ovr*l.ovr*300),morale:90,form:rng(80,95),contractYears:rng(2,5),trainBoost:0,type:l.type,isLegend:true},newStats());
}
function makeClubSquad(clubId,tier,nat){
  var cl=LEGENDS_DB.filter(function(l){return l.club===clubId;}).map(legendToPlayer);
  var used=cl.map(function(l){return l.position;});
  var rem=[].concat(SQUAD_TPL);
  used.forEach(function(pos){var i=rem.indexOf(pos);if(i!==-1)rem.splice(i,1);});
  return cl.concat(rem.map(function(pos){return makePlayer(pos,tier,nat);}));
}
function makeMarket(nat,excludeId){
  var free=LEGENDS_DB.filter(function(l){return l.club==="FREE";}).map(legendToPlayer);
  var others=LEGENDS_DB.filter(function(l){return l.club!==excludeId&&l.club!=="FREE"&&l.ovr<87;}).slice(0,3).map(legendToPlayer);
  var reg=Object.keys(POS_BASE).reduce(function(a,p){return a.concat([makePlayer(p,rng(1,5),nat),makePlayer(p,rng(1,5),nat)]);},[]);
  return free.concat(others).concat(reg);
}
function makeFixtures(myName,others){
  return others.reduce(function(a,opp,i){
    var md1=i+1,md2=others.length+i+1;
    return a.concat([
      {id:"l"+i*2,competition:"league",day:md1*6+rng(0,2),matchday:md1,home:myName,away:opp.name,oppId:opp.id,oppTier:opp.tier,played:false,hg:null,ag:null},
      {id:"l"+(i*2+1),competition:"league",day:md2*6+rng(0,2),matchday:md2,home:opp.name,away:myName,oppId:opp.id,oppTier:opp.tier,played:false,hg:null,ag:null}
    ]);
  },[]);
}
function makeLeague(club,all){return all.map(function(t){return{name:t.name,id:t.id,tier:t.tier,isUser:t.id===club.id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};});}
function teamRating(squad){var s=[].concat(squad).filter(function(p){return !p.injuredFor;}).sort(function(a,b){return b.ovr-a.ovr;}).slice(0,11);return s.length?s.reduce(function(t,p){return t+p.ovr;},0)/s.length:65;}
function lineupRating(lineup,squad){var ids=Object.values(lineup).filter(Boolean);var pl=ids.map(function(id){return squad.find(function(p){return p.id===id;});}).filter(Boolean);return pl.length?pl.reduce(function(s,p){return s+p.ovr;},0)/pl.length:65;}
function poisson(lam){var L=Math.exp(-lam),p=1,k=0;do{k++;p*=Math.random();}while(p>L);return Math.max(0,k-1);}
function calcResult(myR,oppTier,bonus){
  var diff=myR-(oppTier*2.9+2)+(bonus/10);
  var myL=Math.max(0.2,Math.min(4.5,1.45+diff/20));
  var oppL=Math.max(0.2,Math.min(4.5,1.45-diff/20));
  var mg=poisson(myL),og=poisson(oppL);
  var evs=[];
  for(var i=0;i<mg;i++)evs.push({team:"me",min:rng(1,90)});
  for(var j=0;j<og;j++)evs.push({team:"opp",min:rng(1,90)});
  evs.sort(function(a,b){return a.min-b.min;});
  return{mg:mg,og:og,evs:evs};
}
function calcPhase(myR,oppTier,bonus,startMin,durMin){
  var sc=durMin/90;
  // Opp strength scale: tier 1=60, 2=65, 3=70, 4=75, 5=80
  var oppStr=55+oppTier*5;
  // Bonus impact: bad choices (negative) punish 60% more than good ones help
  var bonusEffect=bonus<0?bonus*0.65:bonus*0.4;
  var diff=myR-oppStr+bonusEffect;
  // Lambda (avg goals per phase) — tighter range, more contested
  var myL=Math.max(0.08,Math.min(2.2,1.0+diff*0.045))*sc;
  var oppL=Math.max(0.15,Math.min(2.2,1.0-diff*0.040))*sc;
  var mg=poisson(myL),og=poisson(oppL);
  var evs=[];
  for(var i=0;i<mg;i++)evs.push({team:"me",min:startMin+rng(1,Math.max(1,durMin))});
  for(var j=0;j<og;j++)evs.push({team:"opp",min:startMin+rng(1,Math.max(1,durMin))});
  evs.sort(function(a,b){return a.min-b.min;});
  return{mg:mg,og:og,evs:evs};
}
// ─── BUTEURS ─────────────────────────────
var OPP_SCORER_NAMES=["M. Silva","R. Costa","L. Müller","T. Hansen","D. Kovac","A. Petrov","J. Bauer","F. Rossi","P. Janssen","K. Andersen","N. Werner","V. Sokolov","E. Nilsson","B. Schmidt","C. Romano","S. Novak","H. Berg","O. Lindgren","Y. Kowalski","I. Volkov","D. Mendes","J. Lambert","F. Dubois","M. Castro"];
function pickScorerName(startIds,squad){
  var POS_W={ST:50,LW:30,RW:30,CAM:25,CM:15,CDM:8,LB:4,RB:4,CB:3,GK:1};
  var startPl=startIds.map(function(id){return squad.find(function(p){return p.id===id;});}).filter(Boolean);
  if(!startPl.length)return "Buteur";
  var weighted=[];
  startPl.forEach(function(p){var w=POS_W[p.position]||10;for(var i=0;i<w;i++)weighted.push(p);});
  var sc=weighted[Math.floor(Math.random()*weighted.length)];
  return sc.display||sc.name;
}
function pickOppScorer(){return OPP_SCORER_NAMES[Math.floor(Math.random()*OPP_SCORER_NAMES.length)];}
function autoAssign(squad,slots){
  var asgn={};var used={};
  var available=squad.filter(function(p){return !p.injuredFor;});
  slots.forEach(function(slot,i){var p=available.filter(function(p){return !used[p.id]&&p.position===slot.pos;}).sort(function(a,b){return b.ovr-a.ovr;})[0];if(p){asgn[i]=p.id;used[p.id]=true;}});
  slots.forEach(function(slot,i){if(asgn[i])return;var p=available.filter(function(p){return !used[p.id]&&(slot.compat||[]).indexOf(p.position)!==-1;}).sort(function(a,b){return b.ovr-a.ovr;})[0];if(p){asgn[i]=p.id;used[p.id]=true;}});
  slots.forEach(function(_,i){if(asgn[i])return;var p=available.filter(function(p){return !used[p.id];}).sort(function(a,b){return b.ovr-a.ovr;})[0];if(p){asgn[i]=p.id;used[p.id]=true;}});
  return asgn;
}

// ─── COMPÉTITIONS ───────────────────────────
function getEuroLevel(tier){return tier>=5?"CL":tier>=4?"EL":tier>=3?"UECL":null;}
function getEuroEmoji(ec){return ec==="CL"?"🏆":ec==="EL"?"🎖":ec==="UECL"?"🥉":"🌍";}
function makeCupFixtures(myName,opponents){
  var rounds=["Huitième de Finale","Quart de Finale","Demi-Finale","Finale"];
  var cupDays=[55,115,180,235];
  var pool=[].concat(opponents).sort(function(){return Math.random()-0.5;});
  return rounds.map(function(r,i){
    var opp=pool[i]||pool[0];
    var isHome=i%2===0;
    return{id:"cup"+i,competition:"cup",day:cupDays[i],round:r,home:isHome?myName:opp.name,away:isHome?opp.name:myName,oppTier:opp.tier,played:false,hg:null,ag:null};
  });
}
function makeEuroFixtures(myClub,userLeagueId,euroLevel){
  if(!euroLevel)return[];
  var tierMin=euroLevel==="CL"?4:euroLevel==="EL"?3:2;
  var pool=[];
  LEAGUES.forEach(function(lg){if(lg.id!==userLeagueId){lg.teams.filter(function(t){return t.tier>=tierMin;}).forEach(function(t){pool.push({name:t.name,tier:t.tier,badge:t.badge});});}});
  var opps=pool.sort(function(){return Math.random()-0.5;}).slice(0,3);
  var euroDays=[24,52,80,108,136,164];
  var fx=[];
  opps.forEach(function(opp,i){
    fx.push({id:"euro"+i*2,competition:"euro",day:euroDays[i*2],round:"Phase de Groupes",home:myClub.name,away:opp.name,oppTier:opp.tier,played:false,hg:null,ag:null});
    fx.push({id:"euro"+(i*2+1),competition:"euro",day:euroDays[i*2+1],round:"Phase de Groupes",home:opp.name,away:myClub.name,oppTier:opp.tier,played:false,hg:null,ag:null});
  });
  return fx;
}
// ─── ZONES DE CLASSEMENT ────────────────────
function getZoneInfo(rank,n){
  if(rank<=4)return{color:"#3b82f6",short:"CL",label:"Champions League"};
  if(rank===5)return{color:"#f97316",short:"EL",label:"Europa League"};
  if(rank===6)return{color:"#22d3ee",short:"UCL",label:"Conference League"};
  if(rank>=n-1)return{color:"#ef4444",short:"REL",label:"Relégation"};
  return null;
}
// ─── EFFETS DU PROFIL ───────────────────────
function profileMatchBonus(profId,isLosing){return profId==="tac"?2:profId==="mot"&&isLosing?5:0;}
function profileActionEffects(profId,baseEffects){
  var e=Object.assign({},baseEffects);
  if(profId==="mot"&&e.morale)e.morale=Math.round(e.morale*1.5);
  if(profId==="tac"&&e.boardConf)e.boardConf=e.boardConf+3;
  if(profId==="sco"&&e.newPlayers)e.newPlayers=e.newPlayers+2;
  return e;
}
function profileTransferDiscount(profId){return profId==="sco"?0.08:0;}

// ─── CALENDRIER & ENTRAÎNEMENT ─────────────
var POS_GROUPS={ATT:["ST","LW","RW","CAM"],MID:["CM","CDM","LM","RM"],DEF:["CB","LB","RB"],GK:["GK"]};
var GROUP_LABELS={ATT:"🎯 ATTAQUE",MID:"🎨 MILIEU",DEF:"🛡️ DÉFENSE",GK:"🧤 GARDIENS"};
var DAY_NAMES=["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
function dayLabel(d){return DAY_NAMES[(d-1)%7];}
function dayFull(d){var n=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];return n[(d-1)%7];}
function getAllFixtures(g){var lg=g.fixtures||[];var cp=(g.cupEliminated?[]:(g.cupFixtures||[]));var eu=(g.euroEliminated?[]:(g.euroFixtures||[]));return lg.concat(cp).concat(eu);}
function getNextFixture(g){var all=getAllFixtures(g).filter(function(f){return f&&!f.played&&f.day>=(g.day||1);}).sort(function(a,b){return a.day-b.day;});return all[0]||null;}
function getUpcomingFixtures(g,n){var all=getAllFixtures(g).filter(function(f){return f&&!f.played&&f.day>=(g.day||1);}).sort(function(a,b){return a.day-b.day;});return all.slice(0,n||4);}
function getDayActivity(g){
  var day=g.day||1;
  var all=getAllFixtures(g);
  var today=all.filter(function(f){return f&&!f.played&&f.day===day;})[0];
  if(today)return{type:"match",fix:today};
  var yest=all.filter(function(f){return f&&f.played&&f.day===day-1;})[0];
  if(yest)return{type:"recovery",lastFix:yest};
  var tom=all.filter(function(f){return f&&!f.played&&f.day===day+1;})[0];
  if(tom)return{type:"preMatch",nextFix:tom};
  return{type:"training"};
}
function applyTrainingToSquad(squad,group){
  // group = "ATT" | "MID" | "DEF" | "GK" | "LIGHT" | "REST"
  return squad.map(function(p){
    if(!p)return p;
    if(p.injuredFor)return p; // injured players don't train
    var np=Object.assign({},p);
    if(group==="REST"){
      np.form=Math.min(100,(np.form||80)+18);
    }else if(group==="LIGHT"){
      np.form=Math.max(20,(np.form||80)-6);
    }else{
      var inGroup=(POS_GROUPS[group]||[]).indexOf(np.position)!==-1;
      if(inGroup){
        np.form=Math.max(20,(np.form||80)-(group==="GK"?12:15));
        // Stat boost accumulator (slow progression)
        np.trainBoost=(np.trainBoost||0)+(np.type==="WONDERKID"?0.18:np.age<22?0.12:np.age<32?0.06:0.02);
        // Random injury risk during training
        if(Math.random()<0.025){np.injuredFor=rng(1,2);}
      }else{
        np.form=Math.max(20,(np.form||80)-3); // others do maintenance training
      }
    }
    return np;
  });
}
function applyMatchForm(squad,startIds,subIds){
  return squad.map(function(p){
    if(!p)return p;
    var np=Object.assign({},p);
    if((startIds||[]).indexOf(np.id)!==-1){
      np.form=Math.max(15,(np.form||80)-rng(20,30));
    }else if((subIds||[]).indexOf(np.id)!==-1){
      np.form=Math.max(20,(np.form||80)-rng(10,15));
    }else{
      np.form=Math.min(100,(np.form||80)+5); // didn't play, slight recovery
    }
    return np;
  });
}
function applyAutoRecovery(squad){
  return squad.map(function(p){
    if(!p)return p;
    var np=Object.assign({},p);
    np.form=Math.min(100,(np.form||80)+12);
    if(np.injuredFor>0)np.injuredFor=Math.max(0,np.injuredFor-1);
    return np;
  });
}
function applyPreMatchPrep(squad){
  return squad.map(function(p){
    if(!p)return p;
    var np=Object.assign({},p);
    np.form=Math.max(40,(np.form||80)-3);
    return np;
  });
}
function progressPlayersEndOfSeason(squad){
  return squad.map(function(p){
    if(!p)return p;
    var np=Object.assign({},p);
    // Apply accumulated training boost
    var boost=Math.floor(np.trainBoost||0);
    // Age regression for veterans
    var ageEffect=0;
    if(np.age>=33)ageEffect=-rng(1,3);
    else if(np.age>=30)ageEffect=-rng(0,1);
    else if(np.age<22&&np.pot>np.ovr)ageEffect=rng(1,3); // natural progression
    var delta=boost+ageEffect;
    // Apply delta across stats proportionally
    if(delta!==0){
      ["pac","sho","pas","def","phy"].forEach(function(stat){
        np[stat]=Math.max(20,Math.min(99,(np[stat]||50)+Math.round(delta*0.7+rng(-1,1))));
      });
      // Recompute OVR
      var b=POS_BASE[np.position]||POS_BASE.CM;
      var wT=b.w.reduce(function(a,x){return a+x;},0);
      np.ovr=Math.round([np.pac,np.sho,np.pas,np.def,np.phy].reduce(function(a,v,i){return a+v*b.w[i];},0)/wT);
      np.ovr=Math.min(np.pot||99,np.ovr); // can't exceed potential
    }
    // Age +1, reset training boost, decrement contract
    np.age=(np.age||25)+1;
    np.trainBoost=0;
    np.contractYears=Math.max(0,(np.contractYears||2)-1);
    np.form=rng(75,90); // start of new season fresh
    np.morale=rng(70,95);
    np.goals=0;np.assists=0;np.matchesPlayed=0;
    return np;
  });
}
// ─── RÉPUTATION MANAGER ─────────────────────
function reputationFromTrophies(t){return Math.min(100,30+(t||0)*8);}
function generateFiringOptions(repu,userLeagueId){
  // Generate 3 offers, tier scales with reputation
  var baseTier=repu>=70?3:repu>=50?2:1;
  var opts=[];
  for(var i=0;i<3;i++){
    var tier=Math.max(1,Math.min(4,baseTier+rng(-1,1)));
    var clubName=generateClubName();
    var league=LEAGUES[rng(0,LEAGUES.length-1)];
    opts.push({
      id:"firing"+Date.now()+"_"+i,
      name:clubName.name,short:clubName.short,real:clubName.name,badge:clubName.badge,
      tier:tier,budget:tier*8+rng(2,8),
      league:league,
      objective:getObjective(tier)
    });
  }
  return opts;
}
function generateClubName(){
  var prefixes=["FC","Real","Atlético","Sporting","Olympique","Union","AS","Inter","SC"];
  var cities=["Northgate","Bridgeport","Carrington","Stoneford","Marwick","Halberg","Vellmar","Östra","Karwen","Mistral","Aurillac","Vermilion","Halberd","Rivenwood","Saltburg","Thornfield"];
  var suffixes=["United","City","Athletic","FC","Town","Rovers",""];
  var p=Math.random()<0.6?pick(prefixes)+" ":"";
  var c=pick(cities);
  var s=Math.random()<0.5?" "+pick(suffixes):"";
  var name=(p+c+s).trim().replace(/\s+/g," ");
  var short=name.split(" ").map(function(w){return w[0];}).join("").toUpperCase().substring(0,3);
  var badges=["🦁","🦅","🐺","🐂","🦌","⚓","⚔️","🛡️","⭐","🔥","⚡","🗡️","👑","🌊"];
  return{name:name,short:short,badge:pick(badges)};
}

// ═══════════════════════════════════════════
var OBJECTIVES={
  5:{text:"Remporter le titre 🏆",condition:"rank1",bonus:60},
  4:{text:"Finir dans le Top 4 🏅",condition:"top4",bonus:40},
  3:{text:"Finir dans le Top 8",condition:"top8",bonus:25},
  2:{text:"Éviter la relégation ⚠️",condition:"topHalf",bonus:15},
  1:{text:"Rester en division ⚠️",condition:"survive",bonus:10},
};
function getObjective(tier){return OBJECTIVES[tier]||OBJECTIVES[3];}
function checkObjective(obj,pos,n){
  if(obj.condition==="rank1")return pos===1;
  if(obj.condition==="top4")return pos<=4;
  if(obj.condition==="top8")return pos<=8;
  if(obj.condition==="topHalf")return pos<=Math.floor(n/2);
  if(obj.condition==="survive")return pos<=n-3;
  return false;
}

// ═══════════════════════════════════════════
// FIX 2 — PROGRESSION JOUEURS + TRANSITION SAISON
// ═══════════════════════════════════════════
function endSeason(g,pos){
  var n=g.league.teams.length;
  var obj=g.objective||getObjective(g.club.tier);
  var achieved=checkObjective(obj,pos,n);
  var budgetDelta=achieved?obj.bonus:Math.round(-obj.bonus*0.25);
  var confDelta=achieved?22:-28;
  var progressed=0;
  var newSquad=g.squad.map(function(p){
    var newAge=p.age+1;
    if(newAge>37&&!p.isLegend&&p.ovr<10)return null;
    var newOvr=p.ovr;
    var gap=p.pot-p.ovr;
    if(newAge<=21&&gap>=3){newOvr=Math.min(p.pot,p.ovr+rng(1,3));progressed++;}
    else if(newAge<=25&&gap>=2){newOvr=Math.min(p.pot,p.ovr+rng(0,2));if(newOvr>p.ovr)progressed++;}
    else if(newAge<=28&&gap>=1){newOvr=Math.min(p.pot,p.ovr+rng(0,1));}
    else if(newAge>=33&&!p.isLegend){newOvr=Math.max(1,p.ovr-rng(0,1));}
    return Object.assign({},p,{age:newAge,ovr:newOvr,injuredFor:0,goals:0,assists:0,matchesPlayed:0,morale:65});
  }).filter(Boolean);
  while(newSquad.length<18){newSquad.push(makePlayer(pick(["CB","CM","ST"]),g.club.tier,g.league.nat));}
  var others=g.league.teams.filter(function(t){return t.id!==g.club.id;});
  return{
    achieved:achieved,progressed:progressed,budgetDelta:budgetDelta,
    newG:Object.assign({},g,{
      season:g.season+1,matchday:1,
      squad:newSquad,
      fixtures:makeFixtures(g.club.name,others),
      leagueTable:makeLeague(g.club,g.league.teams),
      market:makeMarket(g.league.nat,g.club.id),
      energy:80,boardConf:Math.min(100,Math.max(10,g.boardConf+confDelta)),
      budget:Math.max(5,parseFloat((g.budget+budgetDelta).toFixed(1))),
      objective:getObjective(g.club.tier),
      lowConfStreak:0,
    }),
  };
}

// ═══════════════════════════════════════════
// FIX 3 — STATS BUTS/PASSES + BLESSURES
// ═══════════════════════════════════════════
var SW={ST:5,LW:3,RW:3,CAM:2,CM:1,CDM:0.5,LM:2,RM:2,CB:0.2,LB:0.3,RB:0.3,GK:0};
var AW={CM:3,CAM:4,LM:2,RM:2,CDM:1,LW:2,RW:2,ST:1,CB:0.2,LB:0.4,RB:0.4,GK:0};
function assignGoals(mg,startIds,squad){
  var starters=startIds.map(function(id){return squad.find(function(p){return p.id===id;});}).filter(Boolean);
  var sq=squad.map(function(p){return Object.assign({},p);});
  for(var i=0;i<mg;i++){
    var sw=starters.map(function(p){return SW[p.position]||1;});
    var tot=sw.reduce(function(a,x){return a+x;},0);
    var r=Math.random()*tot,scorer=starters[0];
    for(var j=0;j<starters.length;j++){r-=sw[j];if(r<=0){scorer=starters[j];break;}}
    var si=sq.findIndex(function(p){return p.id===scorer.id;});
    if(si!==-1)sq[si].goals=(sq[si].goals||0)+1;
    var oth=starters.filter(function(p){return p.id!==scorer.id;});
    if(oth.length>0){
      var aw=oth.map(function(p){return AW[p.position]||1;});
      var ta=aw.reduce(function(a,x){return a+x;},0);
      var r2=Math.random()*ta,ast=oth[0];
      for(var k=0;k<oth.length;k++){r2-=aw[k];if(r2<=0){ast=oth[k];break;}}
      var ai=sq.findIndex(function(p){return p.id===ast.id;});
      if(ai!==-1)sq[ai].assists=(sq[ai].assists||0)+1;
    }
  }
  startIds.forEach(function(id){var idx=sq.findIndex(function(p){return p.id===id;});if(idx!==-1)sq[idx].matchesPlayed=(sq[idx].matchesPlayed||0)+1;});
  return sq;
}
function applyInjuries(startIds,squad){
  return squad.map(function(p){
    if(p.injuredFor>0)return Object.assign({},p,{injuredFor:p.injuredFor-1});
    if(startIds.indexOf(p.id)!==-1&&Math.random()<0.07)return Object.assign({},p,{injuredFor:rng(1,3)});
    return p;
  });
}

// FIX 4 — FENÊTRE DE TRANSFERTS
function isTransferWindow(matchday,matchdays){
  var half=Math.floor(matchdays/2);
  return matchday<=4||(matchday>=half-1&&matchday<=half+3);
}

// ═══════════════════════════════════════════
// CLAUDE API
// ═══════════════════════════════════════════
var FALLBACK=[
  {situation:"L'adversaire monopolise le ballon dans votre camp. Votre bloc recule mètre par mètre, la fatigue se voit déjà.",choices:[{text:"Pressing tout terrain",effect:"Couper leur jeu de relance, gros risque d'espaces dans le dos.",bonus:7},{text:"Bloc médian compact",effect:"Limiter les centres, accepter de subir.",bonus:5},{text:"Changement de système 5-3-2",effect:"Surnombre défensif, fragilise les ailes.",bonus:6}]},
  {situation:"Votre attaquant vient de manquer une occasion énorme. Le groupe baisse les bras, l'adversaire le sent.",choices:[{text:"Discours rageur depuis le banc",effect:"Réveil possible ou crispation totale.",bonus:8},{text:"Faire monter votre arrière latéral",effect:"Surnombre offensif, flanc exposé.",bonus:6},{text:"Calmer le jeu, conserver",effect:"Stabilise mais laisse l'initiative.",bonus:3}]},
  {situation:"Le milieu adverse est dépassé physiquement. Vos relais peuvent prendre le dessus si vous appuyez maintenant.",choices:[{text:"Accélérer le tempo, jeu vertical",effect:"Profite de leur fatigue, exigeant.",bonus:11},{text:"Renforcer le milieu (3e milieu)",effect:"Domination installée, moins de tranchant.",bonus:8},{text:"Garder le rythme actuel",effect:"Stable mais opportunité manquée.",bonus:2}]},
  {situation:"Le gardien adverse multiplie les arrêts décisifs. Vos joueurs commencent à forcer leurs frappes de loin.",choices:[{text:"Combinaisons courtes dans la surface",effect:"Plus de précision, prend du temps.",bonus:9},{text:"Centres aériens systématiques",effect:"Met le gardien sous pression, prévisible.",bonus:6},{text:"Tirs lointains assumés",effect:"Loterie, baisse le moral si rien.",bonus:2}]},
  {situation:"Votre ailier est fauché à l'entrée de la surface. Coup franc en position idéale, mais l'arbitre n'a pas mis jaune.",choices:[{text:"Tir direct sur le but",effect:"Frappe puissante, mur bien placé.",bonus:10},{text:"Combinaison à deux",effect:"Surprend si bien exécutée.",bonus:8},{text:"Centre brossé second poteau",effect:"Joue sur le pic du grand attaquant.",bonus:7}]},
  {situation:"L'adversaire vient de marquer contre le cours du jeu. Vos joueurs se regardent, vous avez dominé jusque-là.",choices:[{text:"Double changement offensif",effect:"Réaction immédiate, déstabilise votre équilibre.",bonus:9},{text:"Recadrer la défense d'abord",effect:"Stabilise, perd du temps à attaquer.",bonus:5},{text:"Repartir sur le même plan",effect:"Confiance dans le travail, risque de paniquer.",bonus:4}]},
  {situation:"Le 9 adverse, leur star, sort sur blessure. Leur remplaçant est moins percutant mais leur entraîneur change de système.",choices:[{text:"Adapter le marquage immédiatement",effect:"Couvre leur nouveau schéma, réorganise tout.",bonus:9},{text:"Profiter pour pousser offensivement",effect:"Frappe pendant qu'ils s'ajustent.",bonus:10},{text:"Conserver votre plan",effect:"Stabilité, n'exploite pas la situation.",bonus:3}]},
  {situation:"Votre capitaine sort sur blessure. L'autorité dans le vestiaire chancelle, le brassard passe au plus expérimenté.",choices:[{text:"Mettre votre meilleur défenseur capitaine",effect:"Stabilise le bloc, perd un relais offensif.",bonus:7},{text:"Discours collectif au prochain arrêt",effect:"Resserre le groupe, prend du temps de jeu.",bonus:8},{text:"Laisser faire et voir",effect:"Risqué mais responsabilise.",bonus:2}]},
  {situation:"L'arbitre vient de refuser un penalty évident. Vos joueurs sont à cran, plusieurs avertis pour contestation.",choices:[{text:"Faire baisser la tension immédiatement",effect:"Évite expulsion, perd le rythme.",bonus:6},{text:"Canaliser la rage sur le jeu",effect:"Booste l'intensité, risque carton rouge.",bonus:9},{text:"Provocation tactique de votre côté",effect:"Renvoie la pression, jeu très tendu.",bonus:3}]},
  {situation:"Vous menez d'un but mais l'adversaire pousse fort. Ils ont rentré un attaquant de plus.",choices:[{text:"Rentrer un défenseur central",effect:"Bétonne mais signale la peur.",bonus:7},{text:"Garder l'attaquant pour les contres",effect:"Menace permanente, défense exposée.",bonus:9},{text:"Faire descendre tout le bloc",effect:"Très défensif, subit sans répondre.",bonus:5}]},
  {situation:"Le banc adverse vous chambre depuis 10 minutes. Votre staff réagit, le ton monte sur la ligne de touche.",choices:[{text:"Réponse cinglante sur le terrain",effect:"Galvanise vos joueurs, risque de surchauffe.",bonus:8},{text:"Ignorer et rester concentré",effect:"Tête froide, l'adversaire s'enhardit.",bonus:6},{text:"Aller voir l'arbitre",effect:"Apaise mais coupe votre rythme.",bonus:3}]},
  {situation:"Vos joueurs courent moins vite depuis 10 minutes. La fraîcheur de votre banc est limitée, vous n'avez plus que 2 changements.",choices:[{text:"Sortir 2 milieux d'un coup",effect:"Souffle neuf au milieu, attaque inchangée.",bonus:8},{text:"Garder vos cartouches pour la fin",effect:"Anticipation, accepte de souffrir maintenant.",bonus:6},{text:"Sortir l'attaquant le plus émoussé",effect:"Maintien du pressing, perd de la finition.",bonus:7}]}
];
function pickFallback(){return FALLBACK[Math.floor(Math.random()*FALLBACK.length)];}
function shortName(p){var nm=p.display||p.name;return nm.split(" ").slice(-1)[0].toUpperCase();}
function posColor(p){return({"GK":"#fbbf24","CB":"#3b82f6","LB":"#60a5fa","RB":"#60a5fa","CDM":"#a78bfa","CM":"#a78bfa","CAM":"#f472b6","LM":"#34d399","RM":"#34d399","LW":"#22c55e","RW":"#22c55e","ST":"#ef4444"}[p]||"#94a3b8");}
function typeColor(t){return t==="LEGEND"?C.gold:t==="WONDERKID"?C.cyan:C.soft;}
function natFlag(n){return({"FR":"🇫🇷","EN":"🏴󠁧󠁢󠁥󠁮󠁧󠁿","ES":"🇪🇸","DE":"🇩🇪","IT":"🇮🇹","BR":"🇧🇷","AR":"🇦🇷","PT":"🇵🇹","BE":"🇧🇪","NL":"🇳🇱","NO":"🇳🇴","UR":"🇺🇾","PL":"🇵🇱","EG":"🇪🇬","NG":"🇳🇬","GE":"🇬🇪","MA":"🇲🇦","KR":"🇰🇷","CA":"🇨🇦","HR":"🇭🇷"}[n]||"🌍");}
function cardGrad(ovr){if(ovr>=90)return["#5c3d00","#b8891a"];if(ovr>=85)return["#0a2e14","#1a6b35"];if(ovr>=80)return["#0a1e3d","#1a4a8b"];if(ovr>=75)return["#1e1e2a","#3a3a52"];return["#2a1205","#5a2810"];}
function ovrColor(o){return o>=90?C.gold:o>=85?C.green:o>=80?C.blue:o>=75?C.soft:C.orange;}

// ═══════════════════════════════════════════
// SAVE SYSTEM — 3 SLOTS
// ═══════════════════════════════════════════
var SLOT_KEYS=["mgr_s1_v9","mgr_s2_v9","mgr_s3_v9"];
var SAVE_VER=9;
var PROFILES_DATA=[{id:"tac",icon:"🧠",name:"Tacticien",desc:"Maître des systèmes.",bonus:"Formation optimale +3, confiance conseil ×1.5"},{id:"mot",icon:"🔥",name:"Motivateur",desc:"Inspire ses joueurs.",bonus:"Moral ×1.5, +5 bonus quand tu perds au score"},{id:"sco",icon:"💼",name:"Recruteur",desc:"Flair pour les pépites.",bonus:"5 joueurs par scout, -8% sur les transferts"}];
function doSave(g,slotNum){
  if(!g)return Promise.resolve(null);
  var key=SLOT_KEYS[(slotNum||1)-1];
  try{
    var d={v:SAVE_VER,at:Date.now(),
      mn:g.manager.name,pid:g.manager.profile.id,tr:g.manager.trophies,repu:g.manager.reputation||30,
      lid:g.league.id,cid:g.club.id,dynClub:g.dynamicClub||null,
      b:g.budget,e:g.energy,bc:g.boardConf,s:g.season,md:g.matchday,day:g.day||1,
      sq:g.squad,lt:g.leagueTable,fx:g.fixtures,mk:g.market,obj:g.objective,lcs:g.lowConfStreak||0,
      cf:g.cupFixtures||[],ef:g.euroFixtures||[],ce:g.cupEliminated||false,ee:g.euroEliminated||false,
      ec:g.euroCompetition||null,er:g.euroRecord||{w:0,d:0,l:0}};
    return window.storage.set(key,JSON.stringify(d)).then(function(){return d.at;});
  }catch(ex){return Promise.resolve(null);}
}
function loadSlot(slotNum){
  var key=SLOT_KEYS[(slotNum||1)-1];
  return window.storage.get(key).then(function(res){
    if(!res)return null;
    var d=JSON.parse(res.value);
    if(!d||d.v!==SAVE_VER)return null;
    var league=LEAGUES.filter(function(l){return l.id===d.lid;})[0];
    var club=d.dynClub||(league?league.teams.filter(function(t){return t.id===d.cid;})[0]:null);
    var profile=PROFILES_DATA.filter(function(p){return p.id===d.pid;})[0];
    if(!league||!club||!profile)return null;
    return{slotNum:slotNum,savedAt:d.at,
      preview:{clubName:club.name,clubBadge:club.badge,leagueFlag:league.flag,leagueName:league.name,season:d.s,matchday:d.md,managerName:d.mn},
      gameState:{
        manager:{name:d.mn,profile:profile,trophies:d.tr,reputation:d.repu||30},
        club:club,league:league,dynamicClub:d.dynClub||null,
        budget:d.b,energy:d.e,boardConf:d.bc,season:d.s,matchday:d.md,day:d.day||1,
        squad:d.sq,leagueTable:d.lt,fixtures:d.fx,market:d.mk,
        objective:d.obj||getObjective(club.tier),lowConfStreak:d.lcs||0,
        cupFixtures:d.cf||[],euroFixtures:d.ef||[],
        cupEliminated:d.ce||false,euroEliminated:d.ee||false,
        euroCompetition:d.ec||null,euroRecord:d.er||{w:0,d:0,l:0}
      }};
  }).catch(function(){return null;});
}
function eraseSlot(slotNum){return window.storage.delete(SLOT_KEYS[(slotNum||1)-1]).catch(function(){return null;});}
function loadAllSlots(){return Promise.all([loadSlot(1),loadSlot(2),loadSlot(3)]);}
function fmtTime(ts){if(!ts)return"";var d=Math.round((Date.now()-ts)/60000);if(d<1)return"à l'instant";if(d<60)return"il y a "+d+"min";var h=Math.floor(d/60);return h<24?"il y a "+h+"h":"il y a "+Math.floor(h/24)+"j";}

// ═══════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════
function Spin(){return <div style={{width:44,height:44,border:"4px solid "+C.border,borderTopColor:C.green,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>;}
function PBadge(props){return <span style={{background:posColor(props.pos),color:"white",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:props.small?9:10,padding:props.small?"1px 4px":"2px 6px",borderRadius:3}}>{props.pos}</span>;}
function EBar(props){var col=props.color||(props.value>60?C.green:props.value>30?C.gold:C.red);return <div><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{props.label}</span><span style={{fontSize:11,color:col,fontWeight:600}}>{props.value+"%"}</span></div><div style={{height:5,background:"#1e2d3d",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:props.value+"%",background:col,borderRadius:3}}/></div></div>;}
function Notifs(props){return <div style={{position:"fixed",top:14,left:"50%",transform:"translateX(-50%)",zIndex:300,display:"flex",flexDirection:"column",gap:8,width:300,pointerEvents:"none"}}>{props.notifs.map(n=><div key={n.id} style={{background:n.type==="error"?C.red:n.type==="success"?C.green:n.type==="gold"?C.gold:C.blue,color:n.type==="success"||n.type==="gold"?"#000":"white",padding:"9px 16px",borderRadius:10,fontSize:13,fontWeight:600,textAlign:"center"}}>{n.msg}</div>)}</div>;}

// ═══════════════════════════════════════════
// FIFA CARD
// ═══════════════════════════════════════════
function FifaCard(props){
  var player=props.player,onClick=props.onClick,selected=props.selected,compact=props.compact,dimmed=props.dimmed;
  if(!player)return null;
  var cg=cardGrad(player.ovr);var c1=cg[0],c2=cg[1];
  var tc=player.isLegend?typeColor(player.type):ovrColor(player.ovr);
  var pname=player.display||player.name;
  var bg1="linear-gradient(145deg,"+c1+","+c2+")";
  var bg2="linear-gradient(155deg,"+c1+","+c2+")";
  var brd1="2px solid "+(selected?tc:tc+"55");
  var brd2="1px solid "+(selected?tc:tc+"44");
  var shd1=selected?"0 0 10px "+tc+"88":"none";
  var shd2=selected?"0 0 14px "+tc+"66":"none";
  var ln=shortName(player);
  var inj=player.injuredFor>0;
  var st=[["PAC",player.pac,"#f472b6"],["TIR",player.sho,C.red],["PAS",player.pas,C.blue],["DEF",player.def,C.green],["PHY",player.phy,C.orange],["POT",player.pot,tc]];
  return compact?(
    <div onClick={onClick} style={{background:bg1,border:brd1,borderRadius:8,padding:"6px 8px",textAlign:"center",cursor:onClick?"pointer":"default",opacity:dimmed||inj?0.45:1,boxShadow:shd1,minWidth:60,transition:"all 0.2s",position:"relative"}}>
      {inj&&<div style={{position:"absolute",top:-4,right:-4,fontSize:12}}>🤕</div>}
      {player.type==="WONDERKID"&&<div style={{position:"absolute",top:-4,left:-4,fontSize:11,filter:"drop-shadow(0 0 3px #06b6d4)"}}>💎</div>}
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:tc,lineHeight:1}}>{player.ovr}</div>
      <div style={{background:posColor(player.position),color:"white",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:8,padding:"1px 3px",borderRadius:3,display:"inline-block",margin:"2px 0"}}>{player.position}</div>
      <div style={{fontSize:9,color:"rgba(255,255,255,0.9)",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:56}}>{ln}</div>
      {player.isLegend&&<div style={{fontSize:8,color:tc}}>{"★"}</div>}
    </div>
  ):(
    <div onClick={onClick} style={{background:bg2,border:brd2,borderRadius:12,padding:"12px 10px",cursor:onClick?"pointer":"default",opacity:dimmed||inj?0.45:1,boxShadow:shd2,width:120,flexShrink:0,transition:"all 0.15s",position:"relative"}}>
      {inj&&<div style={{position:"absolute",top:4,right:6,fontSize:14}}>🤕</div>}
      {player.type==="WONDERKID"&&!player.isLegend&&<div style={{position:"absolute",top:-6,left:-6,background:"#06b6d4",color:"#000",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:8,padding:"2px 6px",borderRadius:6,letterSpacing:0.5,boxShadow:"0 0 8px #06b6d4cc"}}>💎 PÉPITE</div>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:30,color:tc,lineHeight:1}}>{player.ovr}</div>
        <div style={{textAlign:"right"}}>
          <div style={{background:posColor(player.position),color:"white",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,padding:"2px 6px",borderRadius:4}}>{player.position}</div>
          <div style={{fontSize:14,marginTop:3}}>{natFlag(player.nat||"")}</div>
          {player.isLegend&&<div style={{fontSize:9,color:tc,fontWeight:700}}>{"★"+(player.type==="WONDERKID"?" 🌟":"")}</div>}
        </div>
      </div>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:"white",marginBottom:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pname}</div>
      {player.nick&&<div style={{fontSize:9,color:tc,fontStyle:"italic",marginBottom:4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{"\""+player.nick+"\""}</div>}
      {player.type==="WONDERKID"&&!player.isLegend&&player.pot&&<div style={{fontSize:8,color:"#06b6d4",marginBottom:3,fontWeight:600}}>{"↗ Potentiel "+player.pot+" · "+player.age+" ans"}</div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:2}}>
        {st.map(s=>(<div key={s[0]} style={{background:"rgba(0,0,0,0.4)",borderRadius:3,padding:"2px 0",textAlign:"center"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:12,color:s[2],lineHeight:1}}>{s[1]}</div><div style={{fontSize:7,color:"rgba(255,255,255,0.5)"}}>{s[0]}</div></div>))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// TACTICS SCREEN — FIX 5: back button + injury indicators
// ═══════════════════════════════════════════
function TacticsScreen(props){
  var squad=props.squad,clubName=props.clubName,oppName=props.oppName,oppTier=props.oppTier,defaultFm=props.defaultFm,onStartMatch=props.onStartMatch,onCancel=props.onCancel;
  var compBadge=props.compBadge||"🏴 LIGUE";
  var fmState=useState(defaultFm||"4-3-3");var fm=fmState[0],setFm=fmState[1];
  var luState=useState({});var lineup=luState[0],setLineup=luState[1];
  var pickState=useState(null);var pickingSlot=pickState[0],setPickingSlot=pickState[1];
  var talkState=useState(0);var talkIdx=talkState[0],setTalkIdx=talkState[1];
  var searchState=useState("");var searchPicker=searchState[0],setSearchPicker=searchState[1];
  var slots=FORM_SLOTS[fm]||FORM_SLOTS["4-3-3"];
  useEffect(function(){setLineup(autoAssign(squad,slots));},[fm]);
  var startIds=Object.values(lineup).filter(Boolean);
  var bench=[].concat(squad).filter(function(p){return startIds.indexOf(p.id)===-1;}).sort(function(a,b){return b.ovr-a.ovr;});
  var xiSum=startIds.reduce(function(s,id){var p=squad.filter(function(x){return x.id===id;})[0];return s+(p?p.ovr:0);},0);
  var xiOvr=startIds.length?Math.round(xiSum/startIds.length):0;
  var pickerSlot=pickingSlot!==null?slots[pickingSlot]:null;
  var talks=[{label:"💪 Motivant",bonus:8},{label:"🧠 Tactique",bonus:5},{label:"😤 Pression",bonus:3}];
  var slotData=slots.map(function(slot,i){
    var p=squad.filter(function(x){return x.id===lineup[i];})[0]||null;
    var exact=p?p.position===slot.pos:false;
    var compat=p&&!exact?(slot.compat||[]).indexOf(p.position)!==-1:false;
    var inj=p?p.injuredFor>0:false;
    var fc=inj?C.red:p?(exact?C.green:compat?C.gold:C.orange):C.muted+"66";
    var cg=cardGrad(p?p.ovr:0);
    var bg=p?"linear-gradient(145deg,"+cg[0]+","+cg[1]+")":"rgba(0,0,0,0.4)";
    return{slot:slot,i:i,p:p,fc:fc,bg:bg,border:"2px solid "+fc,pn:p?shortName(p):"",ovr:p?p.ovr:0,inj:inj};
  });
  var pickerData=pickerSlot===null?[]:[].concat(squad).filter(function(p){
    if(!searchPicker)return true;
    return (p.display||p.name).toLowerCase().indexOf(searchPicker.toLowerCase())!==-1;
  }).sort(function(a,b){
    var aEx=a.position===pickerSlot.pos,bEx=b.position===pickerSlot.pos;
    var aCo=(pickerSlot.compat||[]).indexOf(a.position)!==-1;
    var bCo=(pickerSlot.compat||[]).indexOf(b.position)!==-1;
    if(aEx!==bEx)return aEx?-1:1;
    if(aCo!==bCo)return aCo?-1:1;
    return b.ovr-a.ovr;
  }).map(function(p){
    var isInXI=startIds.indexOf(p.id)!==-1;
    var isCurrent=lineup[pickingSlot]===p.id;
    var isExact=p.position===pickerSlot.pos;
    var isComp=(pickerSlot.compat||[]).indexOf(p.position)!==-1;
    var fc=isExact?C.green:isComp?C.gold:C.red;
    var fl=isExact?"✓ Exact":isComp?"~ Compat":"○ Hors-poste";
    return{p:p,isInXI:isInXI,isCurrent:isCurrent,fc:fc,fl:fl};
  });
  function assignPlayer(pid){
    var lu=Object.assign({},lineup);
    var existingKey=null;
    Object.keys(lu).forEach(function(k){if(lu[k]===pid)existingKey=k;});
    if(existingKey!==null)lu[existingKey]=lineup[pickingSlot]||null;
    lu[pickingSlot]=pid;
    setLineup(lu);setPickingSlot(null);setSearchPicker("");
  }
  return(
    <div style={{paddingBottom:16}}>
      <div style={{background:"#0c1622",padding:"12px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+C.border}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {onCancel&&<button onClick={onCancel} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:22,padding:0,lineHeight:1}}>{"‹"}</button>}
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:20,color:C.text}}>COMPOSITION</div><div style={{fontSize:11,color:C.muted}}>{compBadge+" · "+clubName+" vs "+oppName+" · "+"★".repeat(oppTier)}</div></div>
        </div>
        <div style={{textAlign:"right"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:ovrColor(xiOvr)}}>{xiOvr}</div><div style={{fontSize:9,color:C.muted}}>OVR XI</div></div>
      </div>
      <div style={{display:"flex",gap:6,padding:"10px 16px",background:C.card2,borderBottom:"1px solid "+C.border}}>
        {Object.keys(FORM_SLOTS).map(f=>(<button key={f} onClick={()=>setFm(f)} style={{flex:1,padding:"7px 4px",borderRadius:7,border:"1px solid "+(fm===f?C.green:C.border),background:fm===f?"#22c55e18":"transparent",color:fm===f?C.green:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>{f}</button>))}
      </div>
      <div style={{position:"relative",margin:"0 16px",borderRadius:10,overflow:"hidden",background:"linear-gradient(180deg,#0d2e10,#0a2a0d)",border:"1px solid #1a4a1d",paddingBottom:"118%"}}>
        <div style={{position:"absolute",inset:0,pointerEvents:"none"}}>
          <div style={{position:"absolute",left:"50%",top:"5%",bottom:"5%",width:1,background:"rgba(255,255,255,0.07)",transform:"translateX(-50%)"}}/>
          <div style={{position:"absolute",left:"10%",right:"10%",top:"50%",height:1,background:"rgba(255,255,255,0.07)"}}/>
          <div style={{position:"absolute",left:"50%",top:"50%",width:70,height:70,border:"1px solid rgba(255,255,255,0.07)",borderRadius:"50%",transform:"translate(-50%,-50%)"}}/>
          <div style={{position:"absolute",left:"25%",right:"25%",top:"4%",height:"16%",border:"1px solid rgba(255,255,255,0.05)",borderRadius:"0 0 4px 4px"}}/>
          <div style={{position:"absolute",left:"25%",right:"25%",bottom:"4%",height:"16%",border:"1px solid rgba(255,255,255,0.05)",borderRadius:"4px 4px 0 0"}}/>
        </div>
        {slotData.map(r=>(<div key={r.i} onClick={()=>setPickingSlot(r.i)} style={{position:"absolute",left:r.slot.x+"%",top:r.slot.y+"%",transform:"translate(-50%,-50%)",textAlign:"center",zIndex:10,cursor:"pointer"}}>
          <div style={{width:46,height:46,borderRadius:"50%",background:r.bg,border:r.border,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 2px",boxShadow:"0 2px 8px rgba(0,0,0,0.5)"}}>
            {r.inj?<span style={{fontSize:18}}>🤕</span>:r.p?<span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,color:ovrColor(r.ovr)}}>{r.ovr}</span>:<span style={{fontSize:18,color:C.muted}}>+</span>}
          </div>
          <div style={{fontSize:8,color:r.p?r.fc:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,background:"rgba(0,0,0,0.5)",borderRadius:3,padding:"1px 4px",display:"inline-block"}}>{r.slot.pos}</div>
          {r.p&&!r.inj&&<div style={{fontSize:8,color:"rgba(255,255,255,0.8)",fontWeight:600,maxWidth:56,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",background:"rgba(0,0,0,0.6)",borderRadius:3,padding:"1px 3px",marginTop:1}}>{r.pn}</div>}
        </div>))}
      </div>
      <div style={{padding:"10px 16px 4px"}}>
        <div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1,marginBottom:8}}>{"REMPLAÇANTS ("+bench.length+")"}</div>
        <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:6}}>
          {bench.slice(0,12).map(p=>(<div key={p.id} style={{flexShrink:0}}><FifaCard player={p} compact={true}/></div>))}
        </div>
      </div>
      <div style={{padding:"8px 16px"}}>
        <div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1,marginBottom:8}}>DISCOURS D'AVANT-MATCH</div>
        <div style={{display:"flex",gap:8}}>
          {talks.map((t,i)=>(<button key={i} onClick={()=>setTalkIdx(i)} style={{flex:1,padding:"9px 6px",borderRadius:8,border:"1px solid "+(talkIdx===i?C.green:C.border),background:talkIdx===i?"#22c55e18":"transparent",color:talkIdx===i?C.green:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer",lineHeight:1.3}}>{t.label}</button>))}
        </div>
      </div>
      <div style={{padding:"8px 16px"}}>
        <button onClick={()=>onStartMatch({lineup:lineup,fm:fm,talkBonus:talks[talkIdx].bonus})} style={{width:"100%",padding:14,background:C.green,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,letterSpacing:1,cursor:"pointer"}}>⚽ LANCER LE MATCH</button>
      </div>
      {pickingSlot!==null&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:200,display:"flex",flexDirection:"column",justifyContent:"flex-end"}} onClick={()=>{setPickingSlot(null);setSearchPicker("");}}>
          <div onClick={function(e){e.stopPropagation();}} style={{background:C.card,borderRadius:"16px 16px 0 0",maxHeight:"70vh",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"12px 16px",borderBottom:"1px solid "+C.border,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:C.text}}>{"Choisir pour "+slots[pickingSlot].pos}</div><div style={{fontSize:11,color:C.muted}}>{"Compatible: "+((slots[pickingSlot].compat||[]).join(", ")||"Tous")}}</div></div>
              <button onClick={()=>{setPickingSlot(null);setSearchPicker("");}} style={{background:"none",border:"none",color:C.muted,fontSize:22,cursor:"pointer"}}>✕</button>
            </div>
            <div style={{padding:"8px 16px",borderBottom:"1px solid "+C.border}}>
              <input value={searchPicker} onChange={function(e){setSearchPicker(e.target.value);}} placeholder="Rechercher..." style={{width:"100%",padding:"8px 12px",background:C.card2,border:"1px solid "+C.border,borderRadius:8,color:C.text,fontSize:13,outline:"none"}}/>
            </div>
            <div style={{overflowY:"auto",padding:"12px 16px",display:"flex",flexWrap:"wrap",gap:10}}>
              {pickerData.map(rd=>(<div key={rd.p.id} style={{position:"relative"}}>
                <FifaCard player={rd.p} selected={rd.isCurrent} dimmed={rd.isInXI&&!rd.isCurrent} onClick={()=>assignPlayer(rd.p.id)}/>
                {rd.isInXI&&!rd.isCurrent&&<div style={{position:"absolute",top:3,right:3,background:C.orange,borderRadius:10,fontSize:9,color:"#000",fontWeight:700,padding:"1px 4px"}}>XI</div>}
                <div style={{textAlign:"center",marginTop:3}}><span style={{fontSize:9,color:rd.fc,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{rd.fl}</span></div>
              </div>))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// MATCH FLOW — live score, realistic AI, progressive phases
// ═══════════════════════════════════════════
function MatchFlow(props){
  var g=props.g||{},onComplete=props.onComplete||function(){},onCancel=props.onCancel||function(){};
  var club=g.club||{name:""},squad=g.squad||[],fixtures=g.fixtures||[],matchday=g.matchday||1;
  var phaseState=useState("tactics");var phase=phaseState[0],setPhase=phaseState[1];
  var cfgState=useState(null);var matchConfig=cfgState[0],setMatchConfig=cfgState[1];
  var myRRef=useRef(0);
  var preloadRef=useRef(null);
  var scenState=useState([]);var scenarios=scenState[0],setScenarios=scenState[1];
  var decState=useState(0);var decIdx=decState[0],setDecIdx=decState[1];
  var bonusState=useState(0);var totalBonus=bonusState[0],setTotalBonus=bonusState[1];
  var chosenState=useState([]);var chosen=chosenState[0],setChosen=chosenState[1];
  var lsState=useState({mg:0,og:0});var liveScore=lsState[0],setLiveScore=lsState[1];
  var evsState=useState([]);var allEvs=evsState[0],setAllEvs=evsState[1];
  var reportState=useState("");var report=reportState[0],setReport=reportState[1];
  var loadNextState=useState(false);var loadingNext=loadNextState[0],setLoadingNext=loadNextState[1];
  var revState=useState(false);var scoreRevealed=revState[0],setScoreRevealed=revState[1];

  var competition=props.competition||"league";
  // Use chronological day-based lookup: next unplayed fixture in this competition
  var fix=getNextFixture(g);
  if(fix&&fix.competition!==competition){
    // Fallback: filter by competition specifically
    if(competition==="cup")fix=(g.cupFixtures||[]).filter(function(f){return f&&!f.played;})[0]||null;
    else if(competition==="euro")fix=(g.euroFixtures||[]).filter(function(f){return f&&!f.played;})[0]||null;
    else fix=fixtures.filter(function(f){return f&&!f.played;}).sort(function(a,b){return (a.day||0)-(b.day||0);})[0]||null;
  }
  if(!fix)return <div style={{padding:30,textAlign:"center",color:C.muted}}><div style={{fontSize:36,marginBottom:12}}>🏁</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:C.text,marginBottom:6}}>AUCUN MATCH À JOUER</div><div style={{fontSize:12,marginBottom:18}}>Cette compétition n'a plus de matchs prévus.</div><button onClick={onCancel} style={{padding:"10px 24px",background:C.green,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>← RETOUR</button></div>;
  var isHome=fix.home===club.name;
  var oppName=isHome?fix.away:fix.home;
  var oppTier=fix.oppTier||2;
  var compBadge=competition==="cup"?"🏆 COUPE":competition==="euro"?getEuroEmoji(g.euroCompetition)+" "+(g.euroCompetition||""):"🏴 LIGUE";

  // Phase durations: 0-20', 20-50', 50-70', 70-90'
  var PSTARTS=[0,20,50,70];
  var PDURS=[20,30,20,20];

  // Precompute display data
  var curSc=scenarios[decIdx]||null;
  var rWon=liveScore.mg>liveScore.og,rDraw=liveScore.mg===liveScore.og;
  var rColor=rWon?C.green:rDraw?C.gold:C.red;
  var rLabel=rWon?"VICTOIRE 🏆":rDraw?"MATCH NUL ⚖️":"DÉFAITE 💔";
  var scoreColor=liveScore.mg>liveScore.og?C.green:liveScore.og>liveScore.mg?C.red:C.gold;
  var evsDisplay=allEvs.map(function(e){return{min:e.min,team:e.team,scorer:e.scorer||(e.team==="me"?"Buteur":"Adverse"),clubLabel:e.team==="me"?club.name:oppName,color:e.team==="me"?C.green:C.red};});
  var choicesDisplay=curSc&&curSc.choices?curSc.choices.map(function(ch,i){return{text:ch.text,effect:ch.effect,abc:["A","B","C"][i]||"?",i:i};}):[];
  var chosenDisplay=chosen.map(function(c){return{text:c.text,effect:c.effect,bc:c.bonus>0?C.green:c.bonus<0?C.red:C.muted,bs:(c.bonus>0?"↑":c.bonus<0?"↓":"→")+" Impact"};});
  var progBars=[{k:0,bg:0<decIdx?C.green:0===decIdx?C.blue:"#1e2d3d"},{k:1,bg:1<decIdx?C.green:1===decIdx?C.blue:"#1e2d3d"},{k:2,bg:2<decIdx?C.green:2===decIdx?C.blue:"#1e2d3d"}];

  useEffect(function(){
    if(phase==="result"){setScoreRevealed(false);var t=setTimeout(function(){setScoreRevealed(true);},700);return function(){clearTimeout(t);};}
  },[phase]);

  function fetchScenario(minute,cMg,cOg,cb){
    // Pick from local SCENARIOS_DB based on score state + game phase
    var state = cMg > cOg ? "winning" : cMg < cOg ? "losing" : "tied";
    var phase = minute < 30 ? "early" : minute < 65 ? "mid" : "late";
    // Tier 1: exact match (state + phase)
    var pool = SCENARIOS_DB.filter(function(s){return s.state===state && s.phase===phase;});
    // Tier 2: same state, any phase
    if(pool.length < 3) pool = SCENARIOS_DB.filter(function(s){return s.state===state;});
    // Tier 3: any state, same phase
    if(pool.length < 3) pool = SCENARIOS_DB.filter(function(s){return s.phase===phase || s.state==="any";});
    // Tier 4: any scenario
    if(pool.length < 3) pool = SCENARIOS_DB;
    var sc = pool[Math.floor(Math.random()*pool.length)];
    // Async-like delay to match old behavior (small UX pause)
    setTimeout(function(){cb(Object.assign({},sc,{minute:minute}));}, 150);
  }

  function handleStartMatch(config){
    setMatchConfig(config);setPhase("loading");
    var rating=config.lineup?lineupRating(config.lineup,squad):teamRating(squad);
    myRRef.current=rating;
    var profId=g.manager&&g.manager.profile?g.manager.profile.id:"";
    var profBonus=profId==="tac"?2:0;
    var talkBonus=(config.talkBonus||0)+profBonus;
    setTotalBonus(talkBonus);setChosen([]);setDecIdx(0);setScenarios([]);
    var p1=calcPhase(rating,oppTier,talkBonus,PSTARTS[0],PDURS[0]);
    var startIds1=config.lineup?Object.values(config.lineup).filter(Boolean):[];
    p1.evs.forEach(function(ev){ev.scorer=ev.team==="me"?pickScorerName(startIds1,squad):pickOppScorer();});
    setLiveScore({mg:p1.mg,og:p1.og});
    setAllEvs(p1.evs);
    fetchScenario(PSTARTS[1],p1.mg,p1.og,function(sc){
      setScenarios([sc]);
      setPhase("decisions");
      // Pre-fetch decision 2 in background pour zero loading
      preloadRef.current=null;
      fetchScenario(PSTARTS[2],p1.mg,p1.og,function(sc2){preloadRef.current=sc2;});
    });
  }

  function handleChoice(ci){
    var sc=scenarios[decIdx];
    if(!sc||!sc.choices||!sc.choices[ci])return;
    var ch=sc.choices[ci];
    var chBonus=typeof ch.bonus==="number"?ch.bonus:0;
    var nb=totalBonus+chBonus;
    var profId=g.manager&&g.manager.profile?g.manager.profile.id:"";
    var isLosing=liveScore.og>liveScore.mg;
    nb=nb+profileMatchBonus(profId,isLosing);
    var nextDec=decIdx+1;
    var ph=calcPhase(myRRef.current,oppTier,nb,PSTARTS[nextDec],PDURS[nextDec]);
    var startIds2=matchConfig&&matchConfig.lineup?Object.values(matchConfig.lineup).filter(Boolean):[];
    ph.evs.forEach(function(ev){ev.scorer=ev.team==="me"?pickScorerName(startIds2,squad):pickOppScorer();});
    var newMg=liveScore.mg+ph.mg;
    var newOg=liveScore.og+ph.og;
    var newEvs=allEvs.concat(ph.evs);
    setTotalBonus(nb);
    setChosen(chosen.concat([ch]));
    setLiveScore({mg:newMg,og:newOg});
    setAllEvs(newEvs);
    if(nextDec>=3){
      setPhase("calculating");
      // Génération locale du rapport (zéro API)
      var won=newMg>newOg,draw=newMg===newOg;
      var openings=won?["Victoire convaincante de "+club.name+".","Triomphe de "+club.name+".","Belle prestation de "+club.name+"."]:draw?["Match nul honorable.","Partage des points entre les deux équipes.","Aucun vainqueur dans cette rencontre."]:["Défaite amère de "+club.name+".","Revers concédé par "+club.name+".",club.name+" est tombé face à "+oppName+"."];
      var middles=won?[" Les hommes ont parfaitement exécuté le plan tactique.","L'équipe a montré une grande maîtrise collective.","Le rendement offensif a fait la différence."]:draw?["Les deux équipes se sont neutralisées dans l'engagement."," Aucune des deux formations n'a su faire la différence.","Un match équilibré avec ses moments de tension."]:[" L'adversaire s'est montré plus efficace dans les zones clés."," L'équipe a manqué de réalisme devant le but."," Plusieurs erreurs défensives ont coûté cher."];
      var endings=won?[" Un succès qui compte dans la course aux objectifs.","Trois points précieux engrangés."," Une victoire qui fait du bien au moral du groupe."]:draw?[" Un point qui ne fait avancer personne."," Le résultat ne satisfait pas la direction."," Match à oublier rapidement."]:[" Il faudra rebondir dès le prochain match."," La déception est de mise dans le vestiaire."," Beaucoup de travail à faire à l'entraînement."];
      var rpt=pick(openings)+" "+pick(middles)+" "+pick(endings);
      setTimeout(function(){setReport(rpt);setPhase("result");},800);
    }else{
      // Si le scénario suivant est déjà pré-fetché : transition instantanée
      if(preloadRef.current){
        var nextSc=preloadRef.current;
        preloadRef.current=null;
        setScenarios(scenarios.concat([nextSc]));
        setDecIdx(nextDec);
        // Pré-fetch le suivant si applicable
        if(nextDec+1<3){
          fetchScenario(PSTARTS[nextDec+2],newMg,newOg,function(sc3){preloadRef.current=sc3;});
        }
      }else{
        setLoadingNext(true);
        fetchScenario(PSTARTS[nextDec+1],newMg,newOg,function(nextSc){
          setScenarios(scenarios.concat([nextSc]));
          setDecIdx(nextDec);
          setLoadingNext(false);
          // Pré-fetch le suivant
          if(nextDec+1<3){
            fetchScenario(PSTARTS[nextDec+2],newMg,newOg,function(sc3){preloadRef.current=sc3;});
          }
        });
      }
    }
  }

  if(phase==="tactics")return <TacticsScreen squad={squad} clubName={club.name} oppName={oppName} oppTier={oppTier} compBadge={compBadge} defaultFm={g.formation||"4-3-3"} onStartMatch={handleStartMatch} onCancel={onCancel}/>;

  if(phase==="loading")return(
    <div style={{minHeight:"60vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,padding:32}}>
      <Spin/>
      <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:C.text,textAlign:"center"}}>COUP D'ENVOI !</div>
      <div style={{fontSize:13,color:C.muted,textAlign:"center"}}>Analyse tactique en cours...</div>
    </div>
  );

  if(loadingNext)return(
    <div style={{minHeight:"50vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,padding:32}}>
      <div style={{background:scoreColor+"15",border:"2px solid "+scoreColor+"55",borderRadius:16,padding:"12px 32px",textAlign:"center"}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:52,color:scoreColor,lineHeight:1}}>{liveScore.mg+"-"+liveScore.og}</div>
        <div style={{fontSize:11,color:C.muted,marginTop:4}}>Score en direct</div>
      </div>
      <Spin/>
      <div style={{fontSize:13,color:C.muted,textAlign:"center"}}>Analyse de la prochaine situation...</div>
    </div>
  );

  if(phase==="calculating")return(
    <div style={{minHeight:"50vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,padding:32}}>
      <div style={{background:rColor+"15",border:"2px solid "+rColor+"44",borderRadius:16,padding:"14px 32px",textAlign:"center"}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:52,color:rColor,lineHeight:1}}>{liveScore.mg+"-"+liveScore.og}</div>
        <div style={{fontSize:12,color:C.muted,marginTop:4}}>Coup de sifflet final</div>
      </div>
      <Spin/>
      <div style={{fontSize:13,color:C.muted}}>Rédaction du rapport...</div>
    </div>
  );

  if(phase==="decisions"&&curSc)return(
    <div style={{padding:16}} className="ai">
      <div style={{display:"flex",gap:4,marginBottom:14}}>
        {progBars.map(pb=>(<div key={pb.k} style={{flex:1,height:4,borderRadius:2,background:pb.bg}}/>))}
      </div>
      <div style={{background:C.card,border:"2px solid "+scoreColor+"66",borderRadius:14,padding:"14px 16px",marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{flex:1,textAlign:"center"}}>
            <div style={{fontSize:9,color:C.green,marginBottom:3,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>MON ÉQUIPE</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{club.name}</div>
          </div>
          <div style={{textAlign:"center",padding:"0 14px"}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:48,color:scoreColor,lineHeight:1}}>{liveScore.mg+"-"+liveScore.og}</div>
            <div style={{fontSize:12,color:scoreColor,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{"⏱ "+curSc.minute+"'"}</div>
          </div>
          <div style={{flex:1,textAlign:"center"}}>
            <div style={{fontSize:9,color:C.muted,marginBottom:3,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>ADVERSAIRE</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{oppName}</div>
          </div>
        </div>
      </div>
      <div style={{background:"#1a2a3a",border:"1px solid #2a3f55",borderRadius:10,padding:14,marginBottom:14}}>
        <div style={{fontSize:10,color:C.blue,letterSpacing:1,marginBottom:6,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{"SITUATION · DÉCISION "+(decIdx+1)+" / 3"}</div>
        <div style={{fontSize:14,color:C.text,lineHeight:1.8}}>{curSc.situation}</div>
      </div>
      <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>VOTRE DÉCISION TACTIQUE :</div>
      {choicesDisplay.map(ch=>(<div key={ch.i} onClick={()=>handleChoice(ch.i)} style={{background:C.card,border:"1px solid "+C.border,borderRadius:12,padding:14,marginBottom:10,cursor:"pointer"}}>
        <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
          <div style={{width:28,height:28,borderRadius:"50%",background:C.green+"22",border:"1px solid "+C.green+"44",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,color:C.green}}>{ch.abc}</span></div>
          <div style={{flex:1}}>
            <div style={{fontWeight:600,fontSize:13,color:C.text,marginBottom:4}}>{ch.text}</div>
            <div style={{fontSize:12,color:C.soft,lineHeight:1.6}}>{ch.effect}</div>
          </div>
        </div>
      </div>))}
    </div>
  );

  if(phase==="result")return(
    <div style={{padding:16}} className="ai">
      <div style={{background:rColor+"12",border:"1px solid "+rColor+"44",borderRadius:14,padding:"18px",marginBottom:12,textAlign:"center"}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:28,color:rColor,letterSpacing:2,marginBottom:10}}>{rLabel}</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:14}}>
          <div style={{flex:1}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:C.green}}>{club.name}</div></div>
          <div style={{background:C.card2,borderRadius:10,padding:"8px 18px"}}>
            {scoreRevealed?<span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:38,color:C.text}} className="pop">{liveScore.mg+"-"+liveScore.og}</span>:<span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:38,color:C.muted}}>?-?</span>}
          </div>
          <div style={{flex:1,textAlign:"right"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:C.text}}>{oppName}</div></div>
        </div>
      </div>
      {scoreRevealed&&evsDisplay.length>0&&<div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"12px",marginBottom:10}}><div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>CHRONOLOGIE</div>{evsDisplay.map((e,i)=>(<div key={i} style={{display:"flex",gap:10,alignItems:"center",marginBottom:6}}><span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:C.gold,width:28,flexShrink:0}}>{e.min+"'"}</span><span style={{fontSize:16,flexShrink:0}}>⚽</span><div style={{flex:1,minWidth:0}}><div style={{fontSize:13,color:e.color,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.scorer}</div><div style={{fontSize:10,color:C.muted}}>{e.clubLabel}</div></div></div>))}</div>}
      {scoreRevealed&&chosenDisplay.length>0&&<div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"12px",marginBottom:10}}><div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>TES DÉCISIONS</div>{chosenDisplay.map((c,i)=>(<div key={i} style={{marginBottom:7,padding:"8px 10px",background:C.card2,borderRadius:7}}><div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:2}}>{c.text}</div><div style={{fontSize:11,color:C.muted}}>{c.effect}</div><div style={{fontSize:11,color:c.bc,marginTop:3,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{c.bs}</div></div>))}</div>}
      {scoreRevealed&&report&&<div style={{background:"#1a2a1a",border:"1px solid #22c55e22",borderRadius:10,padding:"12px",marginBottom:12}}><div style={{fontSize:10,color:C.green,letterSpacing:1,marginBottom:6,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>RAPPORT ✍️</div><div style={{fontSize:13,color:C.soft,lineHeight:1.7}}>{report}</div></div>}
      {scoreRevealed&&<button onClick={()=>onComplete({mg:liveScore.mg,og:liveScore.og,evs:allEvs},oppName,fix,isHome,matchConfig)} style={{width:"100%",padding:14,background:rColor,color:rWon||rDraw?"#000":"white",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,cursor:"pointer"}}>← RETOUR AU HUB</button>}
    </div>
  );
  return null;
}


// ═══════════════════════════════════════════
// SQUAD VIEW — stats + injury status
// ═══════════════════════════════════════════
function SquadView(props){
  var squad=props.squad,onSell=props.onSell;
  var filterState=useState("ALL");var filter=filterState[0],setFilter=filterState[1];
  var selState=useState(null);var selected=selState[0],setSelected=selState[1];
  var posOrder=["GK","CB","LB","RB","CDM","CM","CAM","LM","RM","LW","RW","ST"];
  var positions=["ALL"].concat(posOrder);
  var sorted=[].concat(squad).sort(function(a,b){if(a.injuredFor>0&&b.injuredFor===0)return 1;if(b.injuredFor>0&&a.injuredFor===0)return -1;if(a.isLegend!==b.isLegend)return a.isLegend?-1:1;return posOrder.indexOf(a.position)-posOrder.indexOf(b.position);});
  var filtered=filter==="ALL"?sorted:sorted.filter(function(p){return p.position===filter;});
  var avg=squad.length?Math.round(squad.reduce(function(s,p){return s+p.ovr;},0)/squad.length):0;
  var injured=squad.filter(function(p){return p.injuredFor>0;}).length;
  var selPlayer=selected?squad.filter(function(p){return p.id===selected;})[0]:null;
  var selInfo=selPlayer?[{l:"Âge",v:selPlayer.age+"a",c:C.soft},{l:"Valeur",v:(selPlayer.value/1e6).toFixed(1)+"M€",c:C.gold},{l:"Moral",v:selPlayer.morale+"%",c:selPlayer.morale>70?C.green:C.gold},{l:"⚽ Buts",v:(selPlayer.goals||0)+"",c:C.orange},{l:"🎯 Passes",v:(selPlayer.assists||0)+"",c:C.blue},{l:"📅 Matchs",v:(selPlayer.matchesPlayed||0)+"",c:C.muted}]:[];
  return(
    <div style={{padding:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:C.text}}>EFFECTIF</div>
        <div style={{display:"flex",gap:6}}>
          <div style={{background:C.card,border:"1px solid "+C.green+"33",borderRadius:7,padding:"4px 8px",textAlign:"center"}}><div style={{fontSize:8,color:C.muted}}>MOY</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:C.green}}>{avg}</div></div>
          {injured>0&&<div style={{background:C.card,border:"1px solid "+C.red+"33",borderRadius:7,padding:"4px 8px",textAlign:"center"}}><div style={{fontSize:8,color:C.muted}}>🤕</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:C.red}}>{injured}</div></div>}
        </div>
      </div>
      <div style={{display:"flex",gap:4,overflowX:"auto",paddingBottom:8,marginBottom:10}}>
        {positions.map(pos=>(<button key={pos} onClick={()=>setFilter(pos)} style={{padding:"4px 8px",borderRadius:5,border:"1px solid "+(filter===pos?(posColor(pos)||C.green):C.border),background:filter===pos?(posColor(pos)||C.green)+"22":"transparent",color:filter===pos?(posColor(pos)||C.green):C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>{pos}</button>))}
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
        {filtered.map(p=>(<div key={p.id}><FifaCard player={p} selected={selected===p.id} onClick={()=>setSelected(selected===p.id?null:p.id)}/></div>))}
      </div>
      {selPlayer&&(
        <div style={{background:C.card,border:"1px solid "+(selPlayer.isLegend?typeColor(selPlayer.type):C.border),borderRadius:12,padding:14,marginBottom:8}} className="ai">
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:selPlayer.isLegend?typeColor(selPlayer.type):C.text,marginBottom:2}}>{selPlayer.display||selPlayer.name}</div>
          {selPlayer.nick&&<div style={{fontSize:12,color:typeColor(selPlayer.type),fontStyle:"italic",marginBottom:6}}>{"\""+selPlayer.nick+"\""}</div>}
          {selPlayer.injuredFor>0&&<div style={{background:C.red+"15",border:"1px solid "+C.red+"44",borderRadius:7,padding:"6px 10px",marginBottom:8,fontSize:12,color:C.red}}>{"🤕 Blessé — encore "+selPlayer.injuredFor+" match(s)"}</div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:10}}>
            {selInfo.map(si=>(<div key={si.l} style={{background:C.card2,borderRadius:7,padding:"6px",textAlign:"center"}}><div style={{fontSize:9,color:C.muted}}>{si.l}</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:si.c}}>{si.v}</div></div>))}
          </div>
          {!selPlayer.isLegend&&<button onClick={()=>{onSell(selPlayer);setSelected(null);}} style={{width:"100%",padding:"8px",background:"transparent",color:C.red,border:"1px solid "+C.red+"44",borderRadius:7,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"}}>{"💸 VENDRE "+(selPlayer.value/1e6).toFixed(1)+"M€"}</button>}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// HUB VIEW — FIX 9: objectif + calendrier + single save button
// ═══════════════════════════════════════════

function HubView(props){
  var g=props.g||{};
  var onPlayMatch=props.onPlayMatch||function(){};
  var onTraining=props.onTraining||function(){};
  var onSeasonEnd=props.onSeasonEnd||function(){};
  var savedAt=props.savedAt,onSave=props.onSave,saving=props.saving;
  var manager=g.manager||{name:"",profile:{}};
  var club=g.dynamicClub||g.club||{name:"",short:"",badge:""};
  var league=g.league||{name:"",flag:"",matchdays:38};
  var day=g.day||1,season=g.season||1;
  var squad=g.squad||[],leagueTable=g.leagueTable||[];
  var activity=getDayActivity(g);
  var nextFix=getNextFixture(g);
  var upcoming=getUpcomingFixtures(g,5);
  var sortedTbl=[].concat(leagueTable).sort(function(a,b){return ((b.pts||0)-(a.pts||0))||(((b.gf||0)-(b.ga||0))-((a.gf||0)-(a.ga||0)));});
  var tablePos=sortedTbl.findIndex(function(t){return t.isUser;})+1;
  var injured=squad.filter(function(p){return p.injuredFor>0;});
  var avgForm=squad.length?Math.round(squad.reduce(function(s,p){return s+(p.form||80);},0)/squad.length):80;
  var formColor=avgForm>=75?C.green:avgForm>=55?C.gold:C.red;
  var n=leagueTable.length;
  var obj=g.objective||getObjective(club.tier||1);
  var matchdayDone=g.matchday>league.matchdays;
  // Daily activity badge
  var actBadge,actColor;
  if(activity.type==="match"){actBadge="⚽ JOUR DE MATCH";actColor=C.green;}
  else if(activity.type==="recovery"){actBadge="🌿 RÉCUPÉRATION";actColor=C.cyan;}
  else if(activity.type==="preMatch"){actBadge="🎯 VEILLE DE MATCH";actColor=C.orange;}
  else {actBadge="💪 ENTRAÎNEMENT LIBRE";actColor=C.gold;}
  function fixLabel(f){
    if(!f)return"";
    if(f.competition==="cup")return"🏆 Coupe — "+f.round;
    if(f.competition==="euro")return getEuroEmoji(g.euroCompetition)+" "+(g.euroCompetition||"")+" — "+f.round;
    return"🏴 Ligue — J"+f.matchday;
  }
  function fixOpp(f){
    if(!f)return"";
    return f.home===club.name?f.away:f.home;
  }
  return(
    <div style={{padding:"12px 14px",paddingBottom:24}}>
      {/* Bandeau jour */}
      <div style={{background:C.card,border:"1px solid "+actColor+"55",borderRadius:14,padding:"12px 14px",marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:24,color:C.text}}>{"JOUR "+day}</div><div style={{fontSize:11,color:C.muted}}>{dayFull(day)+" · S"+season}</div></div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:actColor,letterSpacing:1}}>{actBadge}</div>
        </div>
        {/* Stats rapides */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginTop:8}}>
          <div style={{background:C.card2,borderRadius:6,padding:"6px 4px",textAlign:"center"}}><div style={{fontSize:9,color:C.muted}}>FORME</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:formColor}}>{avgForm+"%"}</div></div>
          <div style={{background:C.card2,borderRadius:6,padding:"6px 4px",textAlign:"center"}}><div style={{fontSize:9,color:C.muted}}>RANG</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:tablePos<=4?C.blue:tablePos<=6?C.orange:tablePos>=n-2?C.red:C.text}}>{"#"+(tablePos||"?")}</div></div>
          <div style={{background:C.card2,borderRadius:6,padding:"6px 4px",textAlign:"center"}}><div style={{fontSize:9,color:C.muted}}>BLESSÉS</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:injured.length?C.red:C.green}}>{injured.length}</div></div>
        </div>
      </div>

      {/* ACTIVITÉ DU JOUR */}
      {activity.type==="match"&&activity.fix&&(
        <div style={{background:C.green+"15",border:"2px solid "+C.green+"66",borderRadius:14,padding:14,marginBottom:12}}>
          <div style={{fontSize:10,color:C.green,letterSpacing:1,marginBottom:6,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{fixLabel(activity.fix)}</div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,gap:8}}>
            <div style={{flex:1,textAlign:"center"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:activity.fix.home===club.name?C.green:C.text}}>{activity.fix.home}</div><div style={{fontSize:9,color:C.muted}}>{activity.fix.home===club.name?"🏠 DOM.":"✈️ EXT."}</div></div>
            <div style={{background:C.card2,borderRadius:8,padding:"6px 12px",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:C.gold}}>VS</div>
            <div style={{flex:1,textAlign:"center"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:activity.fix.away===club.name?C.green:C.text}}>{activity.fix.away}</div><div style={{fontSize:9,color:C.muted}}>{activity.fix.away===club.name?"🏠 DOM.":"✈️ EXT."}</div></div>
          </div>
          <button onClick={()=>onPlayMatch(activity.fix.competition,activity.fix)} style={{width:"100%",padding:14,background:C.green,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:17,letterSpacing:1,cursor:"pointer"}}>⚽ JOUER LE MATCH</button>
        </div>
      )}
      {activity.type==="recovery"&&(
        <div style={{background:C.cyan+"12",border:"1px solid "+C.cyan+"44",borderRadius:14,padding:14,marginBottom:12,textAlign:"center"}}>
          <div style={{fontSize:32,marginBottom:6}}>🌿</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:C.text,marginBottom:4}}>Jour de récupération</div>
          <div style={{fontSize:12,color:C.muted,marginBottom:12}}>L'équipe vient de jouer. Tout le monde récupère (+12% forme, blessures -1 jour).</div>
          <button onClick={()=>onTraining("RECOVERY")} style={{width:"100%",padding:11,background:C.cyan,color:"#000",border:"none",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>▶ PASSER AU JOUR SUIVANT</button>
        </div>
      )}
      {activity.type==="preMatch"&&(
        <div style={{background:C.orange+"12",border:"1px solid "+C.orange+"44",borderRadius:14,padding:14,marginBottom:12,textAlign:"center"}}>
          <div style={{fontSize:32,marginBottom:6}}>🎯</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:C.text,marginBottom:4}}>Veille de match</div>
          <div style={{fontSize:12,color:C.muted,marginBottom:12}}>Entraînement très léger pour préparer le match de demain.</div>
          <button onClick={()=>onTraining("PREMATCH")} style={{width:"100%",padding:11,background:C.orange,color:"#000",border:"none",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>▶ PASSER AU JOUR SUIVANT</button>
        </div>
      )}
      {activity.type==="training"&&(
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:14,padding:14,marginBottom:12}}>
          <div style={{fontSize:11,color:C.gold,letterSpacing:1,marginBottom:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,textAlign:"center"}}>CHOISIS L'ENTRAÎNEMENT DU JOUR</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            {["ATT","MID","DEF","GK"].map(function(grp){
              var cnt=squad.filter(function(p){return (POS_GROUPS[grp]||[]).indexOf(p.position)!==-1&&!p.injuredFor;}).length;
              return <button key={grp} onClick={()=>onTraining(grp)} style={{padding:"12px 8px",background:C.card2,color:C.text,border:"1px solid "+C.border,borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,cursor:"pointer",textAlign:"center"}}>
                <div style={{fontSize:14,marginBottom:2}}>{GROUP_LABELS[grp]}</div>
                <div style={{fontSize:10,color:C.muted,fontWeight:500}}>{cnt+" joueurs"}</div>
              </button>;
            })}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <button onClick={()=>onTraining("LIGHT")} style={{padding:"10px 8px",background:"#1e2d3d",color:C.soft,border:"1px solid "+C.border,borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer"}}>⚙️ ENTRAÎNEMENT LÉGER</button>
            <button onClick={()=>onTraining("REST")} style={{padding:"10px 8px",background:"#1a2738",color:C.cyan,border:"1px solid "+C.cyan+"44",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer"}}>😴 JOUR DE REPOS</button>
          </div>
        </div>
      )}

      {/* PROCHAIN MATCH (sauf si on est dans le match aujourd'hui) */}
      {activity.type!=="match"&&nextFix&&(
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:12,padding:"10px 12px",marginBottom:12}}>
          <div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:5,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{"PROCHAIN MATCH · DANS "+(nextFix.day-day)+" J"}</div>
          <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"space-between"}}>
            <div style={{fontSize:11,color:C.green,fontWeight:600}}>{fixLabel(nextFix)}</div>
            <div style={{fontSize:11,color:C.text}}>{"vs "+fixOpp(nextFix)+" · "+"★".repeat(nextFix.oppTier||2)}</div>
          </div>
        </div>
      )}

      {/* CALENDRIER À VENIR */}
      {upcoming.length>1&&(
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"10px 12px",marginBottom:12}}>
          <div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:6,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>CALENDRIER À VENIR</div>
          {upcoming.map(function(f,i){return(
            <div key={f.id} style={{display:"grid",gridTemplateColumns:"48px 1fr 18px",gap:6,padding:"4px 0",borderTop:i?"1px solid "+C.border:"none",alignItems:"center"}}>
              <div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{"J"+f.day+" "+dayLabel(f.day)}</div>
              <div style={{fontSize:11,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{(f.competition==="cup"?"🏆 ":f.competition==="euro"?getEuroEmoji(g.euroCompetition)+" ":"⚽ ")+"vs "+fixOpp(f)}</div>
              <div style={{fontSize:11,color:C.gold,textAlign:"right"}}>{"★".repeat(f.oppTier||2)}</div>
            </div>
          );})}
        </div>
      )}

      {/* OBJECTIFS */}
      <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"10px 12px",marginBottom:12}}>
        <div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:4,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>OBJECTIF DE SAISON</div>
        <div style={{fontSize:13,color:C.gold,fontWeight:600,marginBottom:4}}>{obj.text}</div>
        <div style={{fontSize:11,color:C.muted}}>{"Réputation manager: "+(manager.reputation||30)+"/100"}</div>
      </div>

      {/* INFOS RAPIDES */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"8px 10px"}}><div style={{fontSize:9,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>BUDGET</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:C.gold}}>{"💰"+(g.budget||0).toFixed(0)+"M€"}</div></div>
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"8px 10px"}}><div style={{fontSize:9,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>CONSEIL</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:(g.boardConf||50)<30?C.red:(g.boardConf||50)<60?C.gold:C.green}}>{"👔"+(g.boardConf||50)+"%"}</div></div>
      </div>

      {/* Bouton fin de saison si applicable */}
      {matchdayDone&&<button onClick={onSeasonEnd} style={{width:"100%",padding:13,background:C.gold,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:14,letterSpacing:1,cursor:"pointer",marginBottom:8}}>🏆 BILAN DE FIN DE SAISON</button>}
    </div>
  );
}


// ═══════════════════════════════════════════
// TRANSFER MODAL — multi-step negotiation
// ═══════════════════════════════════════════
function TransferModal(props){
  var player=props.player,budget=props.budget,onClose=props.onClose,onConfirm=props.onConfirm;
  var stepState=useState("offer");var step=stepState[0],setStep=stepState[1];
  var bidState=useState(Math.round(player.value/1e6*10)/10);var bid=bidState[0],setBid=bidState[1];
  var respState=useState(null);var resp=respState[0],setResp=respState[1];
  var baseVal=player.value/1e6;
  var agentFee=Math.round(bid*0.05*10)/10;
  var total=Math.round((bid+agentFee)*10)/10;
  var canAfford=budget>=total;
  var wage=Math.round((player.wage||player.ovr*player.ovr*700)/1000);
  function sendOffer(){
    var ratio=bid/baseVal;
    var discount=profileTransferDiscount(props.profileId||"");
    ratio=ratio+discount;
    var rand=Math.random();
    var accepted=ratio>=1.0||(ratio>=0.88&&rand<0.72)||(ratio>=0.76&&rand<0.30);
    var counter=null;
    if(!accepted&&ratio>=0.68)counter=Math.round(baseVal*1.09*10)/10;
    setResp({accepted:accepted,counter:counter,reason:accepted?"Offre acceptée ! Le club est d'accord.":counter?"Le club demande "+counter+"M€":"Offre trop basse. Le club a refusé."});
    setStep("response");
  }
  if(step==="offer")return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:250,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div onClick={function(e){e.stopPropagation();}} style={{background:C.card,borderRadius:"16px 16px 0 0",padding:20,width:"100%",maxWidth:480,paddingBottom:32}}>
        <div style={{display:"flex",gap:12,marginBottom:16,alignItems:"center"}}>
          <FifaCard player={player} compact={true}/>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:C.gold}}>NÉGOCIATION</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:15,color:C.text,marginTop:2}}>{player.display||player.name}</div>
            <div style={{fontSize:11,color:C.muted,marginTop:3}}>{"Valeur estimée: "+baseVal.toFixed(1)+"M€"}</div>
            <div style={{fontSize:11,color:C.soft,marginTop:2}}>{"Salaire: ~"+wage+"K€/sem · Contrat 3 ans"}</div>
          </div>
        </div>
        <div style={{background:C.card2,borderRadius:10,padding:"12px 14px",marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{fontSize:12,color:C.muted}}>Votre offre au club</span>
            <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:C.text}}>{bid.toFixed(1)+"M€"}</span>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setBid(Math.max(Math.round(baseVal*0.65*10)/10,Math.round((bid-bid*0.1)*10)/10))} style={{flex:1,padding:"9px",background:"#1e2d3d",border:"1px solid "+C.border,borderRadius:8,color:C.text,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"}}>-10%</button>
            <button onClick={()=>setBid(Math.round((bid+bid*0.1)*10)/10)} style={{flex:1,padding:"9px",background:"#1e2d3d",border:"1px solid "+C.border,borderRadius:8,color:C.text,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"}}>+10%</button>
            <button onClick={()=>setBid(Math.round(baseVal*1.15*10)/10)} style={{flex:1,padding:"9px",background:C.gold+"18",border:"1px solid "+C.gold+"44",borderRadius:8,color:C.gold,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>MAX +15%</button>
          </div>
        </div>
        <div style={{background:C.card2,borderRadius:10,padding:"10px 14px",marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:11,color:C.muted}}>Offre club</span><span style={{fontSize:12,color:C.text}}>{bid.toFixed(1)+"M€"}</span></div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:11,color:C.muted}}>Frais agent (5%)</span><span style={{fontSize:12,color:C.orange}}>{agentFee.toFixed(1)+"M€"}</span></div>
          <div style={{borderTop:"1px solid "+C.border,paddingTop:7,display:"flex",justifyContent:"space-between"}}><span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:C.text}}>COÛT TOTAL</span><span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:15,color:canAfford?C.green:C.red}}>{total.toFixed(1)+"M€"}</span></div>
          {!canAfford&&<div style={{fontSize:11,color:C.red,marginTop:6,textAlign:"center"}}>{"Budget dispo: "+budget.toFixed(1)+"M€"}</div>}
        </div>
        <button onClick={sendOffer} disabled={!canAfford} style={{width:"100%",padding:13,background:canAfford?C.gold:"#1e2d3d",color:canAfford?"#000":C.muted,border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,cursor:canAfford?"pointer":"not-allowed"}}>
          {canAfford?"📩 ENVOYER L'OFFRE":"Budget insuffisant"}
        </button>
      </div>
    </div>
  );
  if(step==="response"&&resp)return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:250,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div style={{background:C.card,borderRadius:"16px 16px 0 0",padding:24,width:"100%",maxWidth:480,paddingBottom:32}}>
        <div style={{textAlign:"center",marginBottom:18}}>
          <div style={{fontSize:48,marginBottom:8}}>{resp.accepted?"✅":resp.counter?"🤝":"❌"}</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:resp.accepted?C.green:resp.counter?C.gold:C.red,marginBottom:8}}>{resp.reason}</div>
          {resp.accepted&&<div style={{fontSize:12,color:C.soft}}>{"Contrat 3 ans · "+wage+"K€/sem · Frais agent inclus"}</div>}
          {resp.counter&&<div style={{background:C.gold+"15",borderRadius:8,padding:"8px 12px",marginTop:8}}><div style={{fontSize:12,color:C.gold}}>Contre-offre du club</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:20,color:C.gold,marginTop:2}}>{resp.counter+"M€"+(budget>=resp.counter*1.05?" ✓":" ✗")}</div></div>}
        </div>
        <div style={{display:"flex",gap:10}}>
          {resp.accepted?(
            <button onClick={()=>onConfirm(total,player)} style={{flex:1,padding:13,background:C.green,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,cursor:"pointer"}}>CONFIRMER LE TRANSFERT</button>
          ):resp.counter&&budget>=resp.counter*1.05?(
            <div style={{flex:1,display:"flex",gap:8}}>
              <button onClick={onClose} style={{flex:1,padding:11,background:"transparent",color:C.muted,border:"1px solid "+C.border,borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"}}>Abandonner</button>
              <button onClick={()=>{setBid(resp.counter);setStep("offer");}} style={{flex:2,padding:11,background:C.gold,color:"#000",border:"none",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>{"Proposer "+resp.counter+"M€"}</button>
            </div>
          ):(
            <button onClick={onClose} style={{flex:1,padding:13,background:"transparent",color:C.muted,border:"1px solid "+C.border,borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,cursor:"pointer"}}>Fermer</button>
          )}
        </div>
      </div>
    </div>
  );
  return null;
}

// ═══════════════════════════════════════════
// TRANSFER VIEW — transfer window + negotiation
// ═══════════════════════════════════════════
function TransferView(props){
  var market=props.market,budget=props.budget,onBuy=props.onBuy,matchday=props.matchday,matchdays=props.matchdays;
  var tabState=useState("ALL");var tab=tabState[0],setTab=tabState[1];
  var filterState=useState("ALL");var filter=filterState[0],setFilter=filterState[1];
  var negoState=useState(null);var negoPlayer=negoState[0],setNegoPlayer=negoState[1];
  var windowOpen=isTransferWindow(matchday,matchdays);
  var positions=["ALL","GK","CB","LB","RB","CM","CAM","LW","RW","ST"];
  var base=tab==="FREE"?market.filter(function(p){return p.isLegend;}):market;
  var filteredM=filter==="ALL"?base:base.filter(function(p){return p.position===filter;});
  var mktRows=filteredM.map(function(p){return{p:p,price:(p.value/1e6).toFixed(1)+"M€",affordable:budget>=p.value/1e6*0.7};});
  var half=Math.floor(matchdays/2);
  var winStatus=matchday<=4?"Mercato ouvert jusqu'à J4":matchday<half-1?"Prochain mercato: J"+(half-1):matchday<=half+3?"Mercato hivernal ouvert":"Mercato fermé — reprend à la saison prochaine";
  return(
    <div style={{padding:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:C.text}}>MERCATO</div>
        <div style={{background:C.card,border:"1px solid "+C.gold+"33",borderRadius:7,padding:"5px 10px"}}><span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,color:C.gold}}>{"💰 "+budget.toFixed(1)+"M€"}</span></div>
      </div>
      <div style={{background:windowOpen?"#22c55e12":C.card,border:"1px solid "+(windowOpen?C.green:C.orange)+"44",borderRadius:10,padding:"10px 14px",marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
        <span style={{fontSize:18}}>{windowOpen?"🟢":"🔒"}</span>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:windowOpen?C.green:C.orange}}>{windowOpen?"MERCATO OUVERT":"MERCATO FERMÉ"}</div>
          <div style={{fontSize:11,color:C.muted,marginTop:2}}>{winStatus}</div>
        </div>
      </div>
      <div style={{display:"flex",gap:7,marginBottom:10}}>
        {[["ALL","Tous"],["FREE","⭐ Stars/Libres"]].map(tv=>(<button key={tv[0]} onClick={()=>setTab(tv[0])} style={{flex:1,padding:"8px",borderRadius:7,border:"1px solid "+(tab===tv[0]?C.gold:C.border),background:tab===tv[0]?C.gold+"18":"transparent",color:tab===tv[0]?C.gold:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer"}}>{tv[1]}</button>))}
      </div>
      <div style={{display:"flex",gap:5,marginBottom:10,overflowX:"auto",paddingBottom:4}}>
        {positions.map(p=>(<button key={p} onClick={()=>setFilter(p)} style={{padding:"4px 8px",borderRadius:5,border:"1px solid "+(filter===p?C.green:C.border),background:filter===p?"#22c55e18":"transparent",color:filter===p?C.green:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>{p}</button>))}
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
        {mktRows.map(r=>(<div key={r.p.id}>
          <FifaCard player={r.p} dimmed={!r.affordable}/>
          <div style={{marginTop:5,display:"flex",flexDirection:"column",gap:4}}>
            <div style={{textAlign:"center",fontSize:11,color:C.gold,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{r.price}</div>
            <button onClick={()=>windowOpen&&r.affordable&&setNegoPlayer(r.p)} disabled={!windowOpen||!r.affordable} style={{padding:"6px 4px",background:windowOpen&&r.affordable?C.green:"#1e2d3d",color:windowOpen&&r.affordable?"#000":C.muted,border:"none",borderRadius:7,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:10,cursor:windowOpen&&r.affordable?"pointer":"not-allowed",width:"100%"}}>{!windowOpen?"🔒 Fermé":!r.affordable?"Hors budget":"NÉGOCIER"}</button>
          </div>
        </div>))}
      </div>
      {negoPlayer&&<TransferModal player={negoPlayer} budget={budget} profileId={props.profileId||""} onClose={()=>setNegoPlayer(null)} onConfirm={function(totalCost,pl){onBuy(pl,totalCost);setNegoPlayer(null);}}/>}
    </div>
  );
}

// ═══════════════════════════════════════════
// TABLE VIEW
// ═══════════════════════════════════════════
function TableView(props){
  var leagueTable=props.leagueTable,league=props.league;
  var sorted=[].concat(leagueTable).sort(function(a,b){return (b.pts-a.pts)||((b.gf-b.ga)-(a.gf-a.ga))||b.gf-a.gf;});
  var n=sorted.length;
  var rows=sorted.map(function(t,i){
    var rank=i+1;
    var zone=getZoneInfo(rank,n);
    return{name:t.name,p:t.p,gf:t.gf,pts:t.pts,gd:t.gf-t.ga,isUser:t.isUser,rank:rank,bg:t.isUser?"#22c55e0e":"transparent",rankColor:zone?zone.color:C.muted,zoneColor:zone?zone.color:null,zoneShort:zone?zone.short:null,gdColor:t.gf-t.ga>0?C.green:t.gf-t.ga<0?C.red:C.muted,gdStr:(t.gf-t.ga>0?"+":"")+(t.gf-t.ga)};
  });
  var legends=[{color:C.blue,short:"CL",label:"Ligue des Champions"},{color:C.orange,short:"EL",label:"Europa League"},{color:C.cyan,short:"UCL",label:"Conference League"},{color:C.red,short:"REL",label:"Relégation"}];
  return(
    <div style={{padding:16}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}><span style={{fontSize:20}}>{league?league.flag:""}</span><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:C.text}}>{league?league.name:"CLASSEMENT"}</div></div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
        {legends.map(lz=>(<div key={lz.short} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:10,height:10,borderRadius:2,background:lz.color}}/><span style={{fontSize:9,color:C.muted}}>{lz.label}</span></div>))}
      </div>
      <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:12,overflow:"hidden"}}>
        <div style={{background:C.card2,padding:"7px 10px",display:"grid",gridTemplateColumns:"20px 8px 1fr 24px 32px 24px 34px",gap:3,fontSize:9,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:0.5}}><span>#</span><span/><span>CLUB</span><span style={{textAlign:"center"}}>MJ</span><span style={{textAlign:"center"}}>+/-</span><span style={{textAlign:"center"}}>BU</span><span style={{textAlign:"center"}}>PTS</span></div>
        {rows.map(r=>(<div key={r.name} style={{display:"grid",gridTemplateColumns:"20px 8px 1fr 24px 32px 24px 34px",gap:3,padding:"8px 10px",background:r.bg,borderTop:"1px solid "+C.border,alignItems:"center"}}>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:11,color:r.rankColor}}>{r.rank}</span>
          <div style={{width:4,height:20,borderRadius:2,background:r.zoneColor||"transparent"}}/>
          <span style={{fontSize:11,color:r.isUser?C.green:C.text,fontWeight:r.isUser?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{(r.isUser?"★ ":"")+r.name}</span>
          <span style={{textAlign:"center",fontSize:11,color:C.muted}}>{r.p}</span>
          <span style={{textAlign:"center",fontSize:11,color:r.gdColor}}>{r.gdStr}</span>
          <span style={{textAlign:"center",fontSize:11,color:C.soft}}>{r.gf}</span>
          <span style={{textAlign:"center",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:r.isUser?C.green:C.text}}>{r.pts}</span>
        </div>))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// FIX 12 — ÉCRAN FIN DE SAISON
// ═══════════════════════════════════════════
function SeasonEndScreen(props){
  var g=props.g,onNewSeason=props.onNewSeason;
  var sorted=[].concat(g.leagueTable).sort(function(a,b){return (b.pts-a.pts)||((b.gf-b.ga)-(a.gf-a.ga));});
  var pos=sorted.findIndex(function(t){return t.isUser;})+1;
  var myRow=g.leagueTable.filter(function(t){return t.isUser;})[0]||{pts:0,w:0,d:0,l:0,gf:0,ga:0};
  var obj=g.objective||getObjective(g.club.tier);
  var achieved=checkObjective(obj,pos,g.leagueTable.length);
  var res=endSeason(g,pos);
  var topScorers=[].concat(g.squad).filter(function(p){return (p.goals||0)>0;}).sort(function(a,b){return (b.goals||0)-(a.goals||0);}).slice(0,3);
  var topAssisters=[].concat(g.squad).filter(function(p){return (p.assists||0)>0;}).sort(function(a,b){return (b.assists||0)-(a.assists||0);}).slice(0,1);
  var posColor2=pos===1?C.gold:pos<=4?C.blue:pos<=8?C.green:C.soft;
  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"28px 20px 20px",textAlign:"center",borderBottom:"1px solid "+C.border}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,color:C.muted,letterSpacing:2,marginBottom:6}}>{"BILAN SAISON "+g.season}</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:42,color:posColor2,marginBottom:4}}>{"#"+pos}</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:16,color:C.text}}>{g.club.name}</div>
        <div style={{fontSize:12,color:C.muted}}>{g.league.flag+" "+g.league.name+" · "+myRow.pts+" pts"}</div>
      </div>
      <div style={{flex:1,padding:"20px",overflowY:"auto"}}>
        {/* Objectif */}
        <div style={{background:achieved?"#22c55e12":"#ef444412",border:"1px solid "+(achieved?C.green:C.red)+"44",borderRadius:12,padding:"14px 16px",marginBottom:14,textAlign:"center"}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:20,color:achieved?C.green:C.red,marginBottom:4}}>{achieved?"✅ OBJECTIF ATTEINT !":"❌ OBJECTIF MANQUÉ"}</div>
          <div style={{fontSize:13,color:C.soft,marginBottom:8}}>{obj.text}</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:16,color:achieved?C.green:C.red}}>{achieved?"+"+res.budgetDelta+"M€ de bonus":res.budgetDelta+"M€ (pénalité)"}</div>
        </div>
        {/* Stats saison */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:14}}>
          {[["V",myRow.w+"",C.green],["N",myRow.d+"",C.gold],["D",myRow.l+"",C.red],["BU",(myRow.gf||0)+"",C.orange]].map(si=>(<div key={si[0]} style={{background:C.card,border:"1px solid "+C.border,borderRadius:8,padding:"8px",textAlign:"center"}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:si[2]}}>{si[1]}</div><div style={{fontSize:9,color:C.muted}}>{si[0]}</div></div>))}
        </div>
        {/* Buteurs */}
        {topScorers.length>0&&(
          <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"12px 14px",marginBottom:12}}>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:C.soft,letterSpacing:1,marginBottom:8}}>⚽ BUTEURS DE LA SAISON</div>
            {topScorers.map(p=>(<div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div style={{flex:1}}><span style={{fontSize:12,color:C.text,fontWeight:500}}>{p.display||p.name}</span>{p.isLegend&&<span style={{color:typeColor(p.type),marginLeft:4}}>★</span>}</div>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:C.orange}}>{(p.goals||0)+" ⚽"}</span>
            </div>))}
            {topAssisters.length>0&&topAssisters.map(p=>(<div key={p.id+"a"} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:4,paddingTop:4,borderTop:"1px solid "+C.border}}>
              <span style={{fontSize:12,color:C.soft}}>{p.display||p.name}</span>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:C.blue}}>{(p.assists||0)+" 🎯"}</span>
            </div>))}
          </div>
        )}
        {/* Progression */}
        {res.progressed>0&&<div style={{background:"#22d3ee12",border:"1px solid "+C.cyan+"44",borderRadius:10,padding:"10px 14px",marginBottom:12,fontSize:12,color:C.cyan}}>{"🌱 "+res.progressed+" joueur(s) ont progressé cet été !"}</div>}
        <button onClick={()=>onNewSeason(res.newG)} style={{width:"100%",padding:15,background:C.green,color:"#000",border:"none",borderRadius:12,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,letterSpacing:1,cursor:"pointer"}}>{"▶ SAISON "+(g.season+1)+" →"}</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// FIX ACTIONMODAL — Math.random INSIDE exec
// ═══════════════════════════════════════════
function ActionModal(props){
  var action=props.action,onClose=props.onClose,onConfirm=props.onConfirm;
  var loadState=useState(false);var loading=loadState[0],setLoading=loadState[1];
  var resState=useState(null);var result=resState[0],setResult=resState[1];
  var DEFS={
    training:{icon:"🏋️",title:"ENTRAÎNEMENT",color:C.green,desc:"Séance intensive. Moral et forme améliorés."},
    press:{icon:"📰",title:"CONF. DE PRESSE",color:C.blue,desc:"Rassurez les médias et le conseil."},
    scout:{icon:"🔍",title:"SCOUT REPORT",color:C.purple,desc:"Vos scouts cherchent des profils."},
    rest:{icon:"💤",title:"JOURNÉE DE REPOS",color:C.gold,desc:"Récupérez et rechargez les batteries."},
  };
  var cfg=DEFS[action];
  if(!cfg)return null;
  function exec(){
    setLoading(true);
    // FIX: Math.random() runs HERE (at execution time), not at render time
    var effects,msg;
    if(action==="training"){effects={morale:8,energy:-20,boardConf:2};msg="Séance réussie! Moral +8";}
    else if(action==="press"){var ok=Math.random()>0.3;effects=ok?{boardConf:12,energy:-10}:{boardConf:4,energy:-10};msg=ok?"Excellente conf! Conseil +12":"Conf mitigée. Conseil +4";}
    else if(action==="scout"){effects={newPlayers:3,energy:-15};msg="3 joueurs ajoutés au marché!";}
    else{effects={energy:30};msg="Repos complet. +30 énergie!";}
    setTimeout(function(){setResult({msg:msg,effects:effects});setLoading(false);},700);
  }
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={!result?onClose:undefined}>
      <div onClick={function(e){e.stopPropagation();}} style={{background:C.card,border:"1px solid "+cfg.color+"44",borderRadius:"16px 16px 0 0",padding:24,width:"100%",maxWidth:480}}>
        {!result?(
          <div>
            <div style={{fontSize:38,marginBottom:8,textAlign:"center"}}>{cfg.icon}</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:20,color:cfg.color,textAlign:"center",marginBottom:8}}>{cfg.title}</div>
            <div style={{fontSize:13,color:C.soft,textAlign:"center",lineHeight:1.6,marginBottom:18}}>{cfg.desc}</div>
            {loading?<div style={{display:"flex",justifyContent:"center",padding:18}}><Spin/></div>:(
              <div style={{display:"flex",gap:10}}>
                <button onClick={onClose} style={{flex:1,padding:12,background:"transparent",color:C.muted,border:"1px solid "+C.border,borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer"}}>ANNULER</button>
                <button onClick={exec} style={{flex:2,padding:12,background:cfg.color,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>CONFIRMER</button>
              </div>
            )}
          </div>
        ):(
          <div>
            <div style={{fontSize:38,textAlign:"center",marginBottom:8}}>✅</div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:18,color:C.green,textAlign:"center",marginBottom:12}}>{result.msg}</div>
            <button onClick={()=>onConfirm(result.effects)} style={{width:"100%",padding:12,background:cfg.color,color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,cursor:"pointer"}}>OK</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// HOME SCREEN — 3 save slots
// ═══════════════════════════════════════════
// ═══════════════════════════════════════════
// FIRING SCREEN — choose new club after firing
// ═══════════════════════════════════════════
function FiringScreen(props){
  var g=props.g||{},onChoose=props.onChoose||function(){};
  var managerName=(g.manager&&g.manager.name)||"Coach";
  var oldClub=g.dynamicClub||g.club||{name:"???"};
  var reason=props.reason||"Résultats insuffisants";
  var offers=props.offers||[];
  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",color:C.text}}>
      <div style={{background:"linear-gradient(180deg,#3b0a0a,#070b12)",padding:"36px 24px 24px",textAlign:"center",borderBottom:"1px solid "+C.border}}>
        <div style={{fontSize:48,marginBottom:8}}>📰</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:26,color:C.red,letterSpacing:1}}>TU AS ÉTÉ LIMOGÉ</div>
        <div style={{fontSize:13,color:C.muted,marginTop:6}}>{managerName+" quitte "+oldClub.name}</div>
        <div style={{fontSize:11,color:C.soft,marginTop:4,fontStyle:"italic"}}>{"« "+reason+" »"}</div>
      </div>
      <div style={{flex:1,padding:"20px 16px"}}>
        <div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:2,marginBottom:12,textAlign:"center"}}>3 CLUBS TE PROPOSENT UN CONTRAT</div>
        {offers.map(function(o){return(
          <div key={o.id} style={{background:C.card,border:"1px solid "+C.border,borderRadius:14,padding:14,marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
              <div style={{fontSize:32,flexShrink:0}}>{o.badge||"⚽"}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:17,color:C.text}}>{o.name}</div>
                <div style={{fontSize:11,color:C.gold,marginTop:1}}>{"★".repeat(o.tier||1)+" "+(o.league&&o.league.flag)+" "+(o.league&&o.league.name)}</div>
                <div style={{fontSize:10,color:C.muted,marginTop:1}}>{"💰 Budget: "+o.budget+"M€ · Objectif: "+o.objective.text}</div>
              </div>
            </div>
            <button onClick={()=>onChoose(o)} style={{width:"100%",padding:11,background:C.green,color:"#000",border:"none",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:14,cursor:"pointer"}}>✍️ SIGNER AVEC {(o.short||o.name.toUpperCase()).substring(0,15)}</button>
          </div>
        );})}
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
// HOME SCREEN — clean 3-slot UI
// ═══════════════════════════════════════════
function HomeScreen(props){
  var slots=props.slots||[null,null,null];
  var onSelectSlot=props.onSelectSlot||function(){};
  var onEraseSlot=props.onEraseSlot||function(){};
  function getPos(s){
    if(!s||!s.gameState)return null;
    var tbl=[].concat(s.gameState.leagueTable||[]).sort(function(a,b){return ((b.pts||0)-(a.pts||0))||(((b.gf||0)-(b.ga||0))-((a.gf||0)-(a.ga||0)));});
    var idx=tbl.findIndex(function(t){return t.isUser;});
    return idx>=0?idx+1:null;
  }
  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,paddingBottom:32}}>
      <div style={{background:"linear-gradient(180deg,#0b2138 0%,#070b12 100%)",padding:"40px 20px 28px",textAlign:"center",borderBottom:"1px solid "+C.border}}>
        <div style={{fontSize:54,lineHeight:1,marginBottom:4}}>⚽</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:30,color:C.text,letterSpacing:2}}>FOOTBALL MANAGER</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,color:C.green,letterSpacing:4,marginTop:3}}>SAISON 2025/26</div>
      </div>
      <div style={{padding:"20px 20px 10px"}}>
        <div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:2,textAlign:"center"}}>TES CARRIÈRES (3 EMPLACEMENTS)</div>
      </div>
      <div style={{padding:"0 16px"}}>
        {[1,2,3].map(function(slotNum){
          var s=slots[slotNum-1];
          var pos=s?getPos(s):null;
          var emptyColor=slotNum===1?C.green:slotNum===2?C.blue:C.orange;
          if(s&&s.preview){
            var pv=s.preview;
            var posColor2=pos?(pos<=4?C.blue:pos<=6?C.orange:pos>15?C.red:C.text):C.muted;
            return(
              <div key={slotNum} style={{background:C.card,border:"1px solid "+C.green+"33",borderRadius:14,padding:14,marginBottom:11}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:11}}>
                  <div style={{width:46,height:46,background:C.card2,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0}}>{pv.clubBadge||"⚽"}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:17,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pv.managerName||"Coach"}</div>
                    <div style={{fontSize:12,color:C.green,fontWeight:600,marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pv.clubName}</div>
                    <div style={{fontSize:10,color:C.muted,marginTop:2}}>{(pv.leagueFlag||"")+" "+(pv.leagueName||"")}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0,minWidth:56}}>
                    {pos&&<div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:22,color:posColor2,lineHeight:1}}>{"#"+pos}</div>}
                    <div style={{fontSize:9,color:C.muted,marginTop:2}}>{"S"+pv.season+" · J"+Math.max(0,(pv.matchday||1)-1)}</div>
                  </div>
                </div>
                <div style={{fontSize:10,color:C.soft,marginBottom:10,textAlign:"center"}}>{"💾 Dernière sauvegarde "+fmtTime(s.savedAt)}</div>
                <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:8}}>
                  <button onClick={()=>onSelectSlot(slotNum,s.gameState)} style={{padding:"11px",background:C.green,color:"#000",border:"none",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,cursor:"pointer"}}>▶ CONTINUER</button>
                  <button onClick={function(){if(window.confirm&&!window.confirm("Effacer cette carrière ?"))return;onEraseSlot(slotNum);}} style={{padding:"11px",background:"transparent",color:C.red,border:"1px solid "+C.red+"44",borderRadius:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>🗑️</button>
                </div>
              </div>
            );
          }
          return(
            <div key={slotNum} onClick={()=>onSelectSlot(slotNum,null)} style={{background:C.card,border:"1px dashed "+emptyColor+"55",borderRadius:14,padding:"18px 14px",marginBottom:11,cursor:"pointer",textAlign:"center"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
                <div style={{width:36,height:36,borderRadius:"50%",border:"2px dashed "+emptyColor+"88",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:emptyColor}}>+</div>
                <div style={{textAlign:"left"}}>
                  <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:emptyColor}}>NOUVELLE CARRIÈRE</div>
                  <div style={{fontSize:10,color:C.muted,marginTop:2}}>{"Emplacement "+slotNum+" — Vide"}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{padding:"20px",textAlign:"center"}}>
        <div style={{fontSize:9,color:C.muted,letterSpacing:1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>SAUVEGARDE AUTOMATIQUE · 3 CARRIÈRES EN PARALLÈLE</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// SETUP SCREEN — 4 steps, no save detection
// ═══════════════════════════════════════════
function SetupScreen(props){
  var onStart=props.onStart;
  var stepState=useState("name");var step=stepState[0],setStep=stepState[1];
  var mgrNameState=useState("");var mgrName=mgrNameState[0],setMgrName=mgrNameState[1];
  var inputState=useState("");var inputVal=inputState[0],setInputVal=inputState[1];
  var profileState=useState(null);var profile=profileState[0],setProfile=profileState[1];
  var leagueState=useState(null);var league=leagueState[0],setLeague=leagueState[1];
  var clubState=useState(null);var club=clubState[0],setClub=clubState[1];
  var searchState=useState("");var search=searchState[0],setSearch=searchState[1];

  var filteredTeams=(league?league.teams:[]).filter(function(t){return t.name.toLowerCase().indexOf(search.toLowerCase())!==-1||t.real.toLowerCase().indexOf(search.toLowerCase())!==-1;});
  var tierGroups=[];
  [5,4,3,2,1].forEach(function(tier){var t2=filteredTeams.filter(function(t){return t.tier===tier;});if(t2.length)tierGroups.push({tier:tier,teams:t2});});
  var tierGroupsWithData=[];
  tierGroups.forEach(function(grp){var tdArr=[];grp.teams.forEach(function(t){var lgs=LEGENDS_DB.filter(function(l){return l.club===t.id;});var ltBase=lgs.slice(0,3).map(function(l){return l.display;}).join(", ");var extra=lgs.length-3;tdArr.push({t:t,hasLegends:lgs.length!==0,legendText:extra>=1?ltBase+" +"+extra:ltBase,obj:getObjective(t.tier),ec:getEuroLevel(t.tier)});});tierGroupsWithData.push({tier:grp.tier,teams:tdArr});});
  var clubLegendPlayers=club?LEGENDS_DB.filter(function(l){return l.club===club.id;}).map(legendToPlayer):[];

  if(step==="name")return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"44px 24px 28px",textAlign:"center",borderBottom:"1px solid "+C.border}}>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:40,color:C.green,letterSpacing:2}}>⚽ MANAGER</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:600,fontSize:12,color:C.muted,letterSpacing:4,marginTop:4}}>NOUVELLE CARRIÈRE</div>
      </div>
      <div style={{flex:1,padding:"28px 20px"}}>
        <div style={{fontSize:11,color:C.muted,marginBottom:6,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>ÉTAPE 1/4</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:28,color:C.text,marginBottom:20}}>Quel est ton nom ?</div>
        <input value={inputVal} onChange={function(e){setInputVal(e.target.value);}} onKeyDown={function(e){if(e.key==="Enter"&&inputVal.trim()){setMgrName(inputVal.trim());setStep("profile");}}} placeholder="Ex: Didier Blanc" maxLength={25} style={{width:"100%",padding:"14px 16px",background:C.card2,border:"1px solid "+C.border,borderRadius:10,color:C.text,fontSize:16,fontFamily:"'DM Sans',sans-serif",outline:"none",marginBottom:12}}/>
        <button onClick={function(){if(inputVal.trim()){setMgrName(inputVal.trim());setStep("profile");}}} style={{width:"100%",padding:14,background:inputVal.trim()?C.green:"#1e2d3d",color:inputVal.trim()?"#000":C.muted,border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:17,letterSpacing:1,cursor:inputVal.trim()?"pointer":"not-allowed"}}>CONTINUER →</button>
      </div>
    </div>
  );
  if(step==="profile")return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"28px 20px 20px",borderBottom:"1px solid "+C.border}}>
        <div style={{fontSize:11,color:C.muted,marginBottom:4,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>ÉTAPE 2/4</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:26,color:C.text}}>Ton profil de manager</div>
      </div>
      <div style={{flex:1,padding:"20px"}}>
        {PROFILES_DATA.map(function(p){return(<div key={p.id} onClick={function(){setProfile(p);setStep("league");}} style={{background:C.card,border:"1px solid "+C.border,borderRadius:12,padding:16,marginBottom:10,cursor:"pointer"}}>
          <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
            <div style={{fontSize:34,flexShrink:0}}>{p.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:17,color:C.text,marginBottom:3}}>{p.name}</div>
              <div style={{fontSize:12,color:C.muted,marginBottom:6}}>{p.desc}</div>
              <div style={{background:C.card2,borderRadius:6,padding:"5px 8px",fontSize:11,color:C.gold}}>{"✨ "+p.bonus}</div>
            </div>
          </div>
        </div>);})}
      </div>
    </div>
  );
  if(step==="league")return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"28px 20px 20px",borderBottom:"1px solid "+C.border}}>
        <div style={{fontSize:11,color:C.muted,marginBottom:4,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>ÉTAPE 3/4</div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:26,color:C.text}}>Choisis ton championnat</div>
      </div>
      <div style={{flex:1,padding:"20px"}}>
        {LEAGUES.map(function(lg){return(<div key={lg.id} onClick={function(){setLeague(lg);setSearch("");setStep("club");}} style={{background:C.card,border:"1px solid "+C.border,borderRadius:12,padding:"14px",marginBottom:10,cursor:"pointer",display:"flex",alignItems:"center",gap:14}}><div style={{fontSize:34}}>{lg.flag}</div><div style={{flex:1}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:18,color:C.text}}>{lg.name}</div><div style={{fontSize:11,color:C.muted,marginTop:2}}>{lg.country+" · "+lg.teams.length+" clubs · "+lg.matchdays+" journées"}</div></div><div style={{fontSize:20,color:C.muted}}>{"›"}</div></div>);})}
      </div>
    </div>
  );
  if(step==="club")return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"16px 20px",borderBottom:"1px solid "+C.border}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
          <button onClick={()=>setStep("league")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:22,padding:0}}>{"‹"}</button>
          <div><div style={{fontSize:10,color:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:1}}>{"ÉTAPE 4/4 · "+league.flag+" "+league.name}</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:20,color:C.text}}>Choisis ton club</div></div>
        </div>
        <input value={search} onChange={function(e){setSearch(e.target.value);}} placeholder="🔍 Chercher..." style={{width:"100%",padding:"9px 14px",background:C.card2,border:"1px solid "+C.border,borderRadius:8,color:C.text,fontSize:13,fontFamily:"'DM Sans',sans-serif",outline:"none"}}/>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"12px 16px"}}>
        {tierGroupsWithData.map(function(grp){return(<div key={grp.tier} style={{marginBottom:12}}>
          <div style={{fontSize:10,color:C.gold,letterSpacing:1,marginBottom:7,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700}}>{"★".repeat(grp.tier)+("☆".repeat(5-grp.tier))}</div>
          {grp.teams.map(function(td){return(<div key={td.t.id} onClick={function(){setClub(td.t);setStep("confirm");}} style={{background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:"10px 14px",marginBottom:5,cursor:"pointer",display:"flex",alignItems:"center",gap:12}}>
            <div style={{fontSize:20,width:28,textAlign:"center"}}>{td.t.badge}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:14,color:C.text}}>{td.t.name}</div>
              <div style={{fontSize:10,color:C.muted}}>{td.t.short+" · "+td.t.real}</div>
              {td.hasLegends&&<div style={{fontSize:10,color:C.gold,marginTop:1}}>{"★ "+td.legendText}</div>}
              <div style={{display:"flex",gap:8,marginTop:2}}>
                <span style={{fontSize:9,color:C.soft}}>{"🎯 "+td.obj.text}</span>
                {td.ec&&<span style={{fontSize:9,color:td.ec==="CL"?C.gold:C.orange}}>{getEuroEmoji(td.ec)+" "+td.ec}</span>}
              </div>
            </div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:C.gold,flexShrink:0}}>{"💰"+td.t.budget+"M"}</div>
          </div>);})}
        </div>);})}
      </div>
    </div>
  );
  if(step==="confirm"&&club&&profile&&league)return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(180deg,#0d2035,#070b12)",padding:"24px 20px 20px",borderBottom:"1px solid "+C.border}}>
        <button onClick={()=>setStep("club")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:22,marginBottom:8,display:"block"}}>{"‹"}</button>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:26,color:C.green}}>PRÊT À DÉMARRER ?</div>
      </div>
      <div style={{flex:1,padding:"20px",overflowY:"auto"}}>
        <div style={{background:C.card,border:"1px solid "+C.border,borderRadius:14,padding:18,marginBottom:14,textAlign:"center"}}>
          <div style={{fontSize:50,marginBottom:10}}>{club.badge}</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:24,color:C.text}}>{mgrName}</div>
          <div style={{fontSize:13,color:C.muted}}>{"Manager "+profile.icon+" "+profile.name}</div>
          <div style={{fontSize:12,color:C.soft,fontStyle:"italic",marginTop:2}}>{"("+club.real+")"}</div>
          <div style={{fontSize:13,color:C.green,marginTop:4}}>{"★".repeat(club.tier)+" "+league.flag+" "+league.name}</div>
          <div style={{background:C.card2,borderRadius:8,padding:"8px 12px",marginTop:10,fontSize:11,color:C.gold}}>{"🎯 "+getObjective(club.tier).text}</div>
          {getEuroLevel(club.tier)&&<div style={{background:"#3b82f615",borderRadius:8,padding:"6px 12px",marginTop:6,fontSize:11,color:C.blue}}>{getEuroEmoji(getEuroLevel(club.tier))+" Qualifié: "+getEuroLevel(club.tier)}</div>}
          <div style={{background:"#a78bfa15",borderRadius:8,padding:"6px 12px",marginTop:6,fontSize:11,color:C.purple}}>{"🏆 Coupe Nationale + Championnat"}</div>
        </div>
        {clubLegendPlayers.length>0&&<div style={{background:C.gold+"10",border:"1px solid "+C.gold+"33",borderRadius:10,padding:12,marginBottom:14}}><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:13,color:C.gold,marginBottom:10}}>⭐ STARS DE TON EFFECTIF</div><div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4}}>{clubLegendPlayers.map(function(p){return <div key={p.id}><FifaCard player={p} compact={false}/></div>;})}</div></div>}
        <button onClick={()=>onStart({mgrName:mgrName,profile:profile,league:league,club:club})} style={{width:"100%",padding:16,background:C.green,color:"#000",border:"none",borderRadius:12,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:19,letterSpacing:1,cursor:"pointer"}}>⚽ LANCER MA CARRIÈRE 2025/26</button>
      </div>
    </div>
  );
  return null;
}

// ═══════════════════════════════════════════
// BOTTOM NAV + MAIN APP
// ═══════════════════════════════════════════
var NAV=[{id:"hub",icon:"🏠",label:"HUB"},{id:"squad",icon:"🃏",label:"EFFECTIF"},{id:"transfers",icon:"💸",label:"MERCATO"},{id:"table",icon:"📊",label:"CLASSEMENT"}];
function BottomNav(props){
  var view=props.view,setView=props.setView;
  return <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:C.card,borderTop:"1px solid "+C.border,display:"grid",gridTemplateColumns:"repeat(4,1fr)",zIndex:100}}>
    {NAV.map(function(n){return(<button key={n.id} onClick={()=>setView(n.id)} style={{padding:"10px 4px 8px",background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><span style={{fontSize:20}}>{n.icon}</span><span style={{fontSize:9,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,letterSpacing:0.5,color:n.id===view?C.green:C.muted}}>{n.label}</span>{n.id===view&&<div style={{width:16,height:2,background:C.green,borderRadius:1}}/>}</button>);})}
  </div>;
}

function ManagerAppInner(){
  var screenState=useState("loading");var screen=screenState[0],setScreen=screenState[1];
  var slotsState=useState([null,null,null]);var slots=slotsState[0],setSlots=slotsState[1];
  var activeSlotState=useState(1);var activeSlot=activeSlotState[0],setActiveSlot=activeSlotState[1];
  var viewState=useState("hub");var view=viewState[0],setView=viewState[1];
  var compState=useState("league");var currentComp=compState[0],setCurrentComp=compState[1];
  var actionState=useState(null);var activeAction=actionState[0],setActiveAction=actionState[1];
  var notifsState=useState([]);var notifs=notifsState[0],setNotifs=notifsState[1];
  var gState=useState(null);var g=gState[0],setG=gState[1];
  var savedAtState=useState(null);var savedAt=savedAtState[0],setSavedAt=savedAtState[1];
  var savingState=useState(false);var saving=savingState[0],setSaving=savingState[1];
  var saveTimerRef=useRef(null);
  var containerRef=useRef(null);

  useEffect(function(){loadAllSlots().then(function(loaded){setSlots(loaded);setScreen("home");});},[]); 

  function notify(msg,type){var id=Date.now();setNotifs(function(n){return n.concat([{id:id,msg:msg,type:type||"info"}]);});setTimeout(function(){setNotifs(function(n){return n.filter(function(x){return x.id!==id;});});},3500);}
  function triggerSave(gs,slot){
    // Sauvegarde immédiate (pas de debounce) — critique pour ne pas perdre la partie
    if(!gs)return;
    setSaving(true);
    doSave(gs,slot||activeSlot).then(function(ts){if(ts)setSavedAt(ts);setSaving(false);}).catch(function(){setSaving(false);});
  }
  // Sauvegarde de secours quand l'utilisateur ferme l'onglet/l'app
  useEffect(function(){
    function handleUnload(){if(g){try{doSave(g,activeSlot);}catch(e){}}}
    window.addEventListener("beforeunload",handleUnload);
    window.addEventListener("pagehide",handleUnload);
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&g){try{doSave(g,activeSlot);}catch(e){}}});
    return function(){window.removeEventListener("beforeunload",handleUnload);window.removeEventListener("pagehide",handleUnload);};
  },[g,activeSlot]);
  function handleManualSave(){if(!g||saving)return;setSaving(true);doSave(g,activeSlot).then(function(ts){if(ts){setSavedAt(ts);notify("✅ Sauvegardé!","success");}else notify("❌ Erreur sauvegarde","error");setSaving(false);});}
  useEffect(function(){if(containerRef.current)containerRef.current.scrollTop=0;},[view]);

  function handleSelectSlot(slotNum,gameState){
    try{
      setActiveSlot(slotNum);
      if(gameState){
        if(!gameState.club||!gameState.league||!gameState.squad){notify("⚠️ Sauvegarde corrompue","error");return;}
        setG(gameState);setSavedAt(Date.now());setScreen("game");setView("hub");
      }else{setScreen("setup");}
    }catch(e){notify("❌ Erreur: "+(e.message||"inconnue"),"error");}
  }
  function handleEraseSlot(slotNum){
    try{
      eraseSlot(slotNum).then(function(){var ns=[].concat(slots);ns[slotNum-1]=null;setSlots(ns);notify("Carrière "+slotNum+" effacée","info");}).catch(function(){notify("❌ Erreur effacement","error");});
    }catch(e){notify("❌ Erreur: "+(e.message||"inconnue"),"error");}
  }

  function startGame(opts){
    try{
      if(!opts||!opts.club||!opts.league||!opts.profile||!opts.mgrName){notify("❌ Données manquantes","error");return;}
      var mgrName=opts.mgrName,prof=opts.profile,league=opts.league,club=opts.club;
      var others=(league.teams||[]).filter(function(t){return t&&t.id!==club.id;});
      var euroLevel=getEuroLevel(club.tier||1);
      var newG={
        manager:{name:mgrName,profile:prof,trophies:0,reputation:30},
        club:club,
        league:league,
        dynamicClub:null,
        budget:Math.max(1,Math.round((club.budget||50)*0.22)),
        energy:80,
        boardConf:60,
        season:1,
        day:1,
        squad:makeClubSquad(club.id,club.tier||1,league.nat||"en"),
        formation:"4-3-3",
        leagueTable:makeLeague(club,league.teams||[]),
        fixtures:makeFixtures(club.name,others),
        market:makeMarket(league.nat||"en",club.id),
        matchday:1,
        objective:getObjective(club.tier||1),
        lowConfStreak:0,
        cupFixtures:makeCupFixtures(club.name,others),
        euroFixtures:makeEuroFixtures({name:club.name},league.id,euroLevel),
        cupEliminated:false,
        euroEliminated:false,
        euroCompetition:euroLevel,
        euroRecord:{w:0,d:0,l:0}
      };
      setG(newG);
      setScreen("game");
      setView("hub");
      triggerSave(newG,activeSlot);
      loadAllSlots().then(function(loaded){setSlots(loaded);}).catch(function(){});
    }catch(e){
      notify("❌ Impossible de lancer la carrière: "+(e.message||"erreur"),"error");
      setScreen("home");
    }
  }

  function handleMatchComplete(result,oppName,fix,isHome,matchConfig,competition){
    try{
    if(!result||!fix){setView("hub");return;}
    var mg=result.mg||0,og=result.og||0,hg=isHome?mg:og,ag=isHome?og:mg;
    var won=mg>og,draw=mg===og;
    setG(function(prev){
      var newSquad=prev.squad;
      var startIds=matchConfig&&matchConfig.lineup?Object.values(matchConfig.lineup).filter(Boolean):[];
      if(startIds.length>0&&mg>0)newSquad=assignGoals(mg,startIds,newSquad);
      if(startIds.length>0)newSquad=applyInjuries(startIds,newSquad);
      // Apply form changes based on who played
      newSquad=applyMatchForm(newSquad,startIds,[]);
      var injNow=newSquad.filter(function(p){return p.injuredFor===1;});
      if(injNow.length>0)notify("🤕 Blessure: "+injNow.map(function(p){return p.display||p.name;}).join(", "),"error");
      // Advance day to match day + 1 (recovery starts tomorrow)
      var newDay=Math.max(prev.day||1,(fix.day||prev.day||1)+1);
      var ns={squad:newSquad,energy:Math.max(0,prev.energy-15),formation:matchConfig?matchConfig.fm:prev.formation,day:newDay};
      if(competition==="cup"){
        ns.cupFixtures=(prev.cupFixtures||[]).map(function(f){return f.id===fix.id?Object.assign({},f,{played:true,hg:hg,ag:ag}):f;});
        if(!won&&!draw)ns.cupEliminated=true;
        ns.boardConf=Math.min(100,Math.max(0,prev.boardConf+(won?8:draw?1:-5)));
      }else if(competition==="euro"){
        ns.euroFixtures=(prev.euroFixtures||[]).map(function(f){return f.id===fix.id?Object.assign({},f,{played:true,hg:hg,ag:ag}):f;});
        var er=Object.assign({},prev.euroRecord||{w:0,d:0,l:0});
        if(won)er.w++;else if(draw)er.d++;else er.l++;
        ns.euroRecord=er;
        var played=ns.euroFixtures.filter(function(f){return f.played;}).length;
        if(played>=6&&er.w<3)ns.euroEliminated=true;
        ns.boardConf=Math.min(100,Math.max(0,prev.boardConf+(won?10:draw?2:-6)));
      }else{
        var bd=won?12:draw?2:-8;
        ns.fixtures=prev.fixtures.map(function(f){return f.id===fix.id?Object.assign({},f,{played:true,hg:hg,ag:ag}):f;});
        ns.leagueTable=prev.leagueTable.map(function(team){
          if(team.isUser)return Object.assign({},team,{p:team.p+1,w:team.w+(won?1:0),d:team.d+(draw?1:0),l:team.l+(!won&&!draw?1:0),gf:team.gf+mg,ga:team.ga+og,pts:team.pts+(won?3:draw?1:0)});
          if(team.name===oppName){var oW=og>mg,oD=draw;return Object.assign({},team,{p:team.p+1,w:team.w+(oW?1:0),d:team.d+(oD?1:0),l:team.l+(!oW&&!oD?1:0),gf:team.gf+og,ga:team.ga+mg,pts:team.pts+(oW?3:oD?1:0)});}
          var t1=team.tier||2,lam1=Math.max(0.4,Math.min(3.5,t1*0.55));
          var t2=prev.leagueTable.filter(function(x){return x.name===oppName;})[0];
          var t2t=(t2?t2.tier:2)||2;var lam2=Math.max(0.4,Math.min(3.5,t2t*0.55));
          var a=poisson(lam1),b2=poisson(lam2),aW=a>b2,aD=a===b2;
          return Object.assign({},team,{p:team.p+1,w:team.w+(aW?1:0),d:team.d+(aD?1:0),l:team.l+(!aW&&!aD?1:0),gf:team.gf+a,ga:team.ga+b2,pts:team.pts+(aW?3:aD?1:0)});
        });
        ns.matchday=prev.matchday+1;
        var newBc=Math.min(100,Math.max(0,prev.boardConf+bd));
        var newLcs=newBc<20?(prev.lowConfStreak||0)+1:0;
        ns.boardConf=newBc;ns.lowConfStreak=newLcs;
        if(newLcs>=4){setTimeout(function(){notify("🔴 LIMOGÉ ! 3 clubs te proposent un contrat","error");setTimeout(function(){setScreen("firing");},2000);},500);}
      }
      var next=Object.assign({},prev,ns);triggerSave(next,activeSlot);return next;
    });
    notify(won?"Victoire "+mg+"-"+og+"! 🎉":draw?"Nul "+mg+"-"+og+" ⚖️":"Défaite "+mg+"-"+og+". 😤",won?"success":draw?"info":"error");
    if(competition==="cup"&&!won&&!draw)setTimeout(function(){notify("❌ Éliminé en "+fix.round,"error");},1000);
    if(competition==="euro"&&won)setTimeout(function(){notify("🌍 Victoire en Europe!","gold");},600);
    setView("hub");
    }catch(e){notify("❌ Erreur lors du match: "+(e.message||"inconnue"),"error");setView("hub");}
  }

  // Action quotidienne : entraînement / repos / récupération
  function handleTraining(group){
    try{
      setG(function(prev){
        var newSquad=prev.squad||[];
        var newDay=(prev.day||1)+1;
        if(group==="RECOVERY")newSquad=applyAutoRecovery(newSquad);
        else if(group==="PREMATCH")newSquad=applyPreMatchPrep(newSquad);
        else newSquad=applyTrainingToSquad(newSquad,group);
        // Notify of new injuries from training
        var newInjuries=newSquad.filter(function(p){return p.injuredFor>0;}).length-(prev.squad||[]).filter(function(p){return p.injuredFor>0;}).length;
        if(newInjuries>0)setTimeout(function(){notify("🤕 "+newInjuries+" blessure(s) à l'entraînement","error");},400);
        var next=Object.assign({},prev,{squad:newSquad,day:newDay});
        triggerSave(next,activeSlot);return next;
      });
    }catch(e){notify("❌ Erreur entraînement","error");}
  }

  function handleActionConfirm(effects){
    try{
    setActiveAction(null);
    setG(function(prev){
      var profId=prev.manager&&prev.manager.profile?prev.manager.profile.id:"";
      var fe=profileActionEffects(profId,activeAction||"",effects||{});
      var ns={};
      if(fe.energy!=null)ns.energy=Math.min(100,Math.max(0,(prev.energy||0)+fe.energy));
      if(fe.boardConf)ns.boardConf=Math.min(100,Math.max(0,(prev.boardConf||0)+fe.boardConf));
      if(fe.morale)ns.squad=(prev.squad||[]).map(function(p){return Object.assign({},p,{morale:Math.min(100,(p.morale||0)+fe.morale)});});
      if(fe.newPlayers){var np=[];for(var i=0;i<fe.newPlayers;i++){try{np.push(makePlayer(pick(Object.keys(POS_BASE)),rng(1,5),(prev.league&&prev.league.nat)||"en"));}catch(e){}}ns.market=(prev.market||[]).concat(np);}
      var next=Object.assign({},prev,ns);triggerSave(next,activeSlot);return next;
    });
    notify("Action réalisée!","success");
    }catch(e){notify("❌ Erreur action: "+(e.message||"inconnue"),"error");}
  }
  function handleBuy(player,totalCost){
    try{
      if(!player)return;
      var cost=totalCost!=null?totalCost:(player.value||0)/1e6;
      if(!g||(g.budget||0)<cost){notify("Budget insuffisant!","error");return;}
      setG(function(prev){var next=Object.assign({},prev,{budget:parseFloat(((prev.budget||0)-cost).toFixed(2)),squad:(prev.squad||[]).concat([Object.assign({},player,Object.assign({id:"b"+Date.now()},newStats()))]),market:(prev.market||[]).filter(function(p){return p&&p.id!==player.id;})});triggerSave(next,activeSlot);return next;});
      notify((player.display||player.name||"Joueur")+" recruté! -"+cost.toFixed(1)+"M€","success");
    }catch(e){notify("❌ Erreur transfert: "+(e.message||"inconnue"),"error");}
  }
  function handleSell(player){
    try{
      if(!player||!g)return;
      if((g.squad||[]).length<=14){notify("Effectif trop réduit!","error");return;}
      var gain=(player.value||0)/1e6;
      setG(function(prev){var next=Object.assign({},prev,{budget:parseFloat(((prev.budget||0)+gain).toFixed(2)),squad:(prev.squad||[]).filter(function(p){return p&&p.id!==player.id;})});triggerSave(next,activeSlot);return next;});
      notify((player.display||player.name||"Joueur")+" vendu! +"+gain.toFixed(1)+"M€","success");
    }catch(e){notify("❌ Erreur vente: "+(e.message||"inconnue"),"error");}
  }

  function handleSignNewClub(newClubData){
    try{
      setG(function(prev){
        // Old career stats preserved
        var oldMgr=prev.manager||{};
        var newRep=Math.max(10,(oldMgr.reputation||30)-15);
        var league=newClubData.league;
        var others=(league.teams||[]).filter(function(t){return t&&t.id!==newClubData.id;});
        // Add new club to league table if not present
        var euroLevel=getEuroLevel(newClubData.tier);
        var newG={
          manager:{name:oldMgr.name,profile:oldMgr.profile,trophies:oldMgr.trophies||0,reputation:newRep},
          club:newClubData,
          league:league,
          dynamicClub:newClubData,
          budget:Math.max(2,Math.round(newClubData.budget*0.22)),
          energy:75,boardConf:55,season:(prev.season||1)+1,day:1,
          squad:makeClubSquad(newClubData.id,newClubData.tier,league.nat),
          formation:"4-3-3",
          leagueTable:[].concat(league.teams||[]).map(function(t){return{name:t.id===newClubData.id||t.name===newClubData.name?newClubData.name:t.name,id:t.id,tier:t.tier,isUser:false,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};}).concat([{name:newClubData.name,id:newClubData.id,tier:newClubData.tier,isUser:true,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}]),
          fixtures:makeFixtures(newClubData.name,others),
          market:makeMarket(league.nat||"en",newClubData.id),
          matchday:1,objective:newClubData.objective,lowConfStreak:0,
          cupFixtures:makeCupFixtures(newClubData.name,others),
          euroFixtures:makeEuroFixtures({name:newClubData.name},league.id,euroLevel),
          cupEliminated:false,euroEliminated:false,
          euroCompetition:euroLevel,euroRecord:{w:0,d:0,l:0}
        };
        triggerSave(newG,activeSlot);return newG;
      });
      setScreen("game");setView("hub");
      notify("✍️ Bienvenue à "+newClubData.name+" !","success");
    }catch(e){notify("❌ Erreur signature: "+(e.message||""),"error");}
  }

  if(screen==="loading")return(<div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14}}><Spin/><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:14,color:C.muted,letterSpacing:1}}>CHARGEMENT...</div></div>);
  if(screen==="home")return <HomeScreen slots={slots} onSelectSlot={handleSelectSlot} onEraseSlot={handleEraseSlot}/>;
  if(screen==="setup")return <SetupScreen onStart={startGame}/>;
  if(screen==="firing"&&g){
    var firingOffers=generateFiringOptions((g.manager&&g.manager.reputation)||30,g.league&&g.league.id);
    return <FiringScreen g={g} offers={firingOffers} reason="Le conseil d'administration a décidé de mettre fin à ta mission." onChoose={handleSignNewClub}/>;
  }
  if(screen==="seasonEnd"&&g)return <SeasonEndScreen g={g} onNewSeason={function(newG){setG(newG);setScreen("game");setView("hub");triggerSave(newG,activeSlot);notify("Saison "+(newG.season)+" — Bonne chance! 🍀","gold");loadAllSlots().then(function(l){setSlots(l);});}}/>;
  if(!g)return null;
  var inMatch=view==="match";
  return(
    <div ref={containerRef} style={{fontFamily:"'DM Sans',sans-serif",background:C.bg,minHeight:"100vh",color:C.text,maxWidth:480,margin:"0 auto",paddingBottom:inMatch?0:72,overflowY:"auto"}}>
      <Notifs notifs={notifs}/>
      {!inMatch&&(
        <div style={{background:"#0c1622",borderBottom:"1px solid "+C.border,padding:"9px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50}}>
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:14,color:C.green,letterSpacing:1}}>{"⚽ "+((g.club&&g.club.short)||"???")+" · "+((g.league&&g.league.flag)||"")}</div><div style={{fontSize:9,color:C.muted}}>{"S"+(g.season||1)+" · J"+Math.max(0,(g.matchday||1)-1)+"/"+((g.league&&g.league.matchdays)||38)}</div></div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button onClick={handleManualSave} disabled={saving} style={{background:"none",border:"none",cursor:"pointer",padding:"4px 6px"}}><div style={{fontSize:14,textAlign:"center"}}>{saving?"⏳":"💾"}</div><div style={{fontSize:8,color:saving?C.muted:savedAt?C.green:C.muted,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,whiteSpace:"nowrap"}}>{saving?"...":(savedAt?fmtTime(savedAt):"Sauv.")}</div></button>
            <div style={{textAlign:"right"}}><div style={{fontSize:8,color:C.muted}}>BUDGET</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:C.gold}}>{"💰"+g.budget.toFixed(0)+"M"}</div></div>
            <div style={{textAlign:"right"}}><div style={{fontSize:8,color:C.muted}}>CONSEIL</div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,color:g.boardConf<30?C.red:g.boardConf<60?C.gold:C.green}}>{"👔"+g.boardConf+"%"}</div></div>
          </div>
        </div>
      )}
      {view==="hub"&&<HubView g={g} onAction={setActiveAction} onPlayMatch={function(comp,fix){setCurrentComp(comp||"league");setView("match");}} onTraining={handleTraining} savedAt={savedAt} onSave={handleManualSave} saving={saving} onSeasonEnd={()=>setScreen("seasonEnd")}/>}
      {view==="squad"&&<SquadView squad={g.squad} onSell={handleSell}/>}
      {view==="transfers"&&<TransferView market={g.market} budget={g.budget} onBuy={handleBuy} matchday={g.matchday} matchdays={g.league.matchdays}/>}
      {view==="table"&&<TableView leagueTable={g.leagueTable} league={g.league}/>}
      {view==="match"&&<MatchFlow g={g} competition={currentComp} onComplete={function(result,oppName,fix,isHome,matchConfig){handleMatchComplete(result,oppName,fix,isHome,matchConfig,currentComp);}} onCancel={()=>setView("hub")}/>}
      {!inMatch&&<BottomNav view={view} setView={setView}/>}
      {activeAction&&<ActionModal action={activeAction} onClose={()=>setActiveAction(null)} onConfirm={handleActionConfirm}/>}
    </div>
  );
}

// ═══════════════════════════════════════════
// ERROR BOUNDARY — catche TOUTE erreur de rendu
// ═══════════════════════════════════════════
class ErrorBoundary extends Component {
  constructor(props){
    super(props);
    this.state={hasError:false,errorMsg:"",errorCount:0};
  }
  static getDerivedStateFromError(error){
    return{hasError:true,errorMsg:(error&&error.message)||"Erreur inconnue"};
  }
  componentDidCatch(error,info){
    try{console.error("Game error:",error,info);}catch(e){}
  }
  handleReset(){
    this.setState({hasError:false,errorMsg:"",errorCount:this.state.errorCount+1});
  }
  handleResetSlots(){
    try{
      ["mgr_s1_v9","mgr_s2_v9","mgr_s3_v9"].forEach(function(k){try{window.storage.delete(k);}catch(e){}});
    }catch(e){}
    this.setState({hasError:false,errorMsg:"",errorCount:0});
    setTimeout(function(){try{window.location.reload();}catch(e){}},300);
  }
  render(){
    if(this.state.hasError){
      var self=this;
      return React.createElement("div",{style:{minHeight:"100vh",background:"#070b12",color:"#e6eef9",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'DM Sans',sans-serif"}},
        React.createElement("div",{style:{fontSize:48,marginBottom:16}},"⚠️"),
        React.createElement("div",{style:{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:24,color:"#22c55e",marginBottom:8,textAlign:"center"}},"OUPS, UN BUG"),
        React.createElement("div",{style:{fontSize:13,color:"#94a3b8",marginBottom:20,textAlign:"center",maxWidth:320}},"Quelque chose n'a pas marché mais ta partie est sauvée. Tu peux retourner au menu ou recharger."),
        React.createElement("div",{style:{background:"#141d2e",border:"1px solid #ef444466",borderRadius:10,padding:"10px 14px",marginBottom:20,fontSize:11,color:"#ef4444",fontFamily:"monospace",maxWidth:320,wordBreak:"break-word",textAlign:"center"}},this.state.errorMsg),
        React.createElement("button",{onClick:function(){self.handleReset();},style:{padding:"12px 28px",background:"#22c55e",color:"#000",border:"none",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,cursor:"pointer",marginBottom:10}},"↻ RETOURNER AU MENU"),
        React.createElement("button",{onClick:function(){self.handleResetSlots();},style:{padding:"10px 22px",background:"transparent",color:"#ef4444",border:"1px solid #ef444466",borderRadius:10,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer"}},"🗑️ Tout effacer (sauvegardes incluses)")
      );
    }
    return this.props.children;
  }
}

export default function ManagerApp(){
  return React.createElement(ErrorBoundary,null,React.createElement(ManagerAppInner,null));
}
