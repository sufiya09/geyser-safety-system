
import React, { useMemo, useState } from "react";
import {
  Box, Typography, Button, IconButton, TextField,
  InputAdornment, Chip, Avatar, LinearProgress,
  MenuItem, Select
} from "@mui/material";
import {
  Droplets, Users, Building2, Wifi, WifiOff,
  ShieldAlert, ShieldCheck, Activity, Search,
  Bell, ChevronDown, ArrowRight, ArrowUpRight,
  Thermometer, Gauge, Waves, Wrench, CalendarDays,
  FileBarChart, Plus, CircleCheck, AlertTriangle,
  Radio, MapPin, RefreshCw, Clock3, Server,
  Settings, ClipboardList, Zap, Database,
  Signal, Eye, X
} from "lucide-react";

const devices = [
  { id:"GYS-102", company:"AquaTherm", companyId:"CMP-001", location:"Hyderabad", temp:"48°C", pressure:"1.8 bar", status:"Connected", signal:98, sensor:"Operational" },
  { id:"GYS-118", company:"HeatWave", companyId:"CMP-002", location:"Secunderabad", temp:"62°C", pressure:"2.4 bar", status:"Warning", signal:72, sensor:"Inspection required" },
  { id:"GYS-125", company:"AquaTherm", companyId:"CMP-001", location:"Warangal", temp:"45°C", pressure:"1.6 bar", status:"Connected", signal:95, sensor:"Operational" },
  { id:"GYS-131", company:"ThermoPlus", companyId:"CMP-003", location:"Hyderabad", temp:"—", pressure:"—", status:"Offline", signal:0, sensor:"No communication" },
  { id:"GYS-145", company:"HeatWave", companyId:"CMP-002", location:"Vijayawada", temp:"51°C", pressure:"1.9 bar", status:"Connected", signal:91, sensor:"Operational" },
  { id:"GYS-156", company:"AquaTherm", companyId:"CMP-001", location:"Nizamabad", temp:"49°C", pressure:"1.7 bar", status:"Connected", signal:96, sensor:"Operational" },
];

const alerts = [
  { id:"ALT-2401", title:"Abnormal temperature reading", device:"GYS-118", company:"HeatWave", time:"8 minutes ago", level:"Critical", category:"Temperature" },
  { id:"ALT-2402", title:"Device communication interrupted", device:"GYS-131", company:"ThermoPlus", time:"24 minutes ago", level:"Warning", category:"Connectivity" },
  { id:"ALT-2403", title:"Pressure variation detected", device:"GYS-109", company:"AquaTherm", time:"1 hour ago", level:"Warning", category:"Pressure" },
  { id:"ALT-2404", title:"Sensor communication restored", device:"GYS-125", company:"AquaTherm", time:"3 hours ago", level:"Resolved", category:"Connectivity" },
];

const companies = [
  { name:"AquaTherm", id:"CMP-001", devices:420, users:510, share:42 },
  { name:"HeatWave", id:"CMP-002", devices:310, users:390, share:31 },
  { name:"ThermoPlus", id:"CMP-003", devices:180, users:210, share:18 },
  { name:"Other brands", id:"CMP-004", devices:70, users:140, share:9 },
];

const activities = [
  { title:"New company registered", detail:"Aqua Living Solutions", time:"10:42 AM", color:"#C49A52" },
  { title:"Monitoring device connected", detail:"GYS-145 · HeatWave", time:"09:58 AM", color:"#628C7B" },
  { title:"Safety alert generated", detail:"ALT-2401 · GYS-118", time:"09:31 AM", color:"#B96F5D" },
  { title:"New user account created", detail:"Platform registration", time:"08:45 AM", color:"#628C7B" },
];

const maintenance = [
  { id:"GYS-118", task:"Sensor inspection", date:"Today", status:"Due" },
  { id:"GYS-145", task:"Routine device inspection", date:"02 Jan", status:"Upcoming" },
  { id:"GYS-102", task:"Sensor calibration", date:"04 Jan", status:"Upcoming" },
];

const nav = [
  ["Overview",Activity],
  ["Users",Users],
  ["Companies",Building2],
  ["Devices",Droplets],
  ["Alerts",ShieldAlert],
  ["Maintenance",Wrench],
  ["Reports",FileBarChart],
];

function Heading({ eyebrow, title, action }) {
  return (
    <Box sx={{display:"flex",justifyContent:"space-between",alignItems:"end",mb:2.5,gap:2}}>
      <Box>
        <Typography sx={{fontSize:10,letterSpacing:2,color:"#92998E",fontWeight:800}}>{eyebrow}</Typography>
        <Typography sx={{fontSize:{xs:20,md:24},fontWeight:800,color:"#263F39",mt:.5}}>{title}</Typography>
      </Box>
      {action}
    </Box>
  );
}

function Status({value}) {
  const colors = {
    Connected:["#E5EFE7","#42745A"],
    Warning:["#F7EEDB","#A77A31"],
    Offline:["#F4E5E1","#B45F50"],
    Critical:["#F4E5E1","#B45F50"],
    Resolved:["#E5EFE7","#42745A"],
    Due:["#F4E5E1","#B45F50"],
    Upcoming:["#F7EEDB","#A77A31"],
  };
  const [bg,color] = colors[value] || colors.Connected;
  return <Chip label={value} size="small" sx={{bgcolor:bg,color,borderRadius:10,fontWeight:750,fontSize:10,height:24}}/>;
}

function Metric({icon:Icon,label,value,note,color}) {
  return (
    <Box sx={{px:{xs:1,md:2},py:1.5}}>
      <Box sx={{display:"flex",alignItems:"center",gap:1,mb:1.4}}>
        <Box sx={{width:34,height:34,borderRadius:"50%",bgcolor:color+"19",color,display:"grid",placeItems:"center"}}>
          <Icon size={17}/>
        </Box>
        <Typography sx={{fontSize:10,color:"#899087",fontWeight:700}}>{label}</Typography>
      </Box>
      <Typography sx={{fontSize:{xs:25,md:31},fontWeight:850,color:"#263F39",letterSpacing:-1.5}}>{value}</Typography>
      <Typography sx={{fontSize:9,color:"#92968D",mt:.5}}>{note}</Typography>
    </Box>
  );
}

function NetworkGauge() {
  return (
    <Box sx={{width:175,height:175,borderRadius:"50%",background:"conic-gradient(#C49A52 0deg 340deg,#53675A 340deg 360deg)",p:"12px",mx:"auto"}}>
      <Box sx={{width:"100%",height:"100%",borderRadius:"50%",bgcolor:"#263F39",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",color:"#fff"}}>
        <Typography sx={{fontSize:39,fontWeight:850,letterSpacing:-2}}>94.4%</Typography>
        <Typography sx={{fontSize:9,letterSpacing:2,color:"#C8D4C9"}}>DEVICE UPTIME</Typography>
      </Box>
    </Box>
  );
}

export default function AdminDashboard() {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("All");
  const [alertFilter,setAlertFilter] = useState("All");
  const [activeNav,setActiveNav] = useState("Overview");
  const [notificationOpen,setNotificationOpen] = useState(false);

  const filteredDevices = useMemo(() =>
    devices.filter(d =>
      `${d.id} ${d.company} ${d.companyId} ${d.location}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter==="All" || d.status===filter)
    ),[query,filter]);

  const filteredAlerts = alerts.filter(a =>
    alertFilter==="All" || a.level===alertFilter
  );

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});
  };

  return (
    <Box sx={{minHeight:"100vh",bgcolor:"#F3F0E6",color:"#263F39",overflow:"hidden"}}>

      {/* HEADER */}
      <Box sx={{height:76,bgcolor:"#172F29",color:"#fff",px:{xs:2,md:5},display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <Box sx={{display:"flex",alignItems:"center",gap:1.5}}>
          <Box sx={{width:40,height:40,borderRadius:"50% 50% 50% 12px",bgcolor:"#C49A52",display:"grid",placeItems:"center",color:"#172F29"}}>
            <Droplets size={21}/>
          </Box>
          <Box>
            <Typography sx={{fontWeight:850,fontSize:17,letterSpacing:1.5}}>GEYSERGUARD</Typography>
            <Typography sx={{fontSize:8,letterSpacing:2,color:"#B7C6B8"}}>PLATFORM CONTROL CENTRE</Typography>
          </Box>
        </Box>
        <Box sx={{display:"flex",alignItems:"center",gap:1}}>
          <Box sx={{display:{xs:"none",sm:"flex"},alignItems:"center",gap:1,bgcolor:"#29443B",px:1.5,py:1,borderRadius:20}}>
            <Box sx={{width:7,height:7,bgcolor:"#8DC69D",borderRadius:"50%"}}/>
            <Typography sx={{fontSize:10}}>Platform operational</Typography>
          </Box>
          <IconButton onClick={()=>setNotificationOpen(!notificationOpen)} sx={{color:"#fff"}}>
            <Bell size={19}/>
          </IconButton>
          <Avatar sx={{bgcolor:"#D7C49B",color:"#263F39",width:34,height:34}}>A</Avatar>
          <Box sx={{display:{xs:"none",sm:"block"}}}>
            <Typography sx={{fontSize:11,fontWeight:750}}>Administrator</Typography>
            <Typography sx={{fontSize:9,color:"#B7C6B8"}}>System Manager</Typography>
          </Box>
          <ChevronDown size={14}/>
        </Box>
      </Box>

      {notificationOpen && (
        <Box sx={{position:"absolute",right:20,top:85,zIndex:5,bgcolor:"#fff",p:2.5,width:270,borderRadius:4,boxShadow:"0 12px 40px #172F2930"}}>
          <Box sx={{display:"flex",justifyContent:"space-between"}}>
            <Typography fontWeight={800}>Notifications</Typography>
            <IconButton size="small" onClick={()=>setNotificationOpen(false)}><X size={15}/></IconButton>
          </Box>
          <Typography sx={{fontSize:12,color:"#7F897F",mt:1}}>24 open safety events require administrator review.</Typography>
          <Button size="small" onClick={()=>{setActiveNav("Alerts");setNotificationOpen(false);scrollToSection("alerts");}}>Review alerts</Button>
        </Box>
      )}

      {/* NAVIGATION */}
      <Box sx={{bgcolor:"#263F39",px:{xs:1,md:5},display:"flex",overflowX:"auto",gap:.5}}>
        {nav.map(([label,Icon])=>(
          <Button key={label} startIcon={<Icon size={14}/>} onClick={()=>{setActiveNav(label);scrollToSection(label==="Overview"?"top":label.toLowerCase());}} sx={{flexShrink:0,borderRadius:"16px 16px 0 0",px:2,py:1.5,textTransform:"none",fontSize:10,fontWeight:700,color:activeNav===label?"#263F39":"#C0CDC1",bgcolor:activeNav===label?"#F3F0E6":"transparent","&:hover":{bgcolor:activeNav===label?"#F3F0E6":"#36574B"}}}>
            {label}
          </Button>
        ))}
      </Box>

      <Box id="top" sx={{maxWidth:1500,mx:"auto",px:{xs:2,md:5},py:4}}>

        {/* HERO */}
        <Box sx={{position:"relative",overflow:"hidden",minHeight:205,bgcolor:"#DCE5D9",borderRadius:{xs:5,"md":"30px 90px 30px 90px"},px:{xs:3,md:5},py:4,display:"flex",justifyContent:"space-between",alignItems:"center",gap:2}}>
          <Box sx={{position:"absolute",width:260,height:260,border:"1px solid #A6B6A4",borderRadius:"50%",right:120,top:-160}}/>
          <Box sx={{position:"relative",maxWidth:650}}>
            <Typography sx={{fontSize:10,letterSpacing:2.5,fontWeight:800,color:"#7D8C7D"}}>ADMINISTRATOR / PLATFORM OVERVIEW</Typography>
            <Typography sx={{fontSize:{xs:29,md:40},fontWeight:850,lineHeight:1.12,letterSpacing:-1.7,mt:1.5}}>
              One platform.<br/>Complete safety oversight.
            </Typography>
            <Typography sx={{fontSize:12,color:"#718072",mt:1.5,lineHeight:1.8,maxWidth:470}}>
              Manage companies, monitor connected geyser devices, review safety alerts and oversee the GEYSERGUARD ecosystem.
            </Typography>
            <Box sx={{display:"flex",gap:1,mt:2.5,flexWrap:"wrap"}}>
              <Button startIcon={<Plus size={14}/>} onClick={()=>setActiveNav("Devices")} sx={{bgcolor:"#263F39",color:"#fff",borderRadius:20,textTransform:"none",fontSize:10,px:2.5}}>Manage devices</Button>
              <Button endIcon={<ArrowUpRight size={14}/>} onClick={()=>{setActiveNav("Alerts");scrollToSection("alerts");}} sx={{color:"#263F39",textTransform:"none",fontSize:10}}>Review safety alerts</Button>
            </Box>
          </Box>
          <Box sx={{display:{xs:"none",md:"grid"},placeItems:"center",width:125,height:125,borderRadius:"50% 50% 45% 55%",bgcolor:"#263F39",mr:5,flexShrink:0}}>
            <ShieldCheck size={58} color="#E8C98D" strokeWidth={1.3}/>
          </Box>
        </Box>

        {/* OVERVIEW METRICS */}
        <Box sx={{mt:3,bgcolor:"#FFFEFA",borderRadius:7,p:2,display:"grid",gridTemplateColumns:{xs:"repeat(2,1fr)",sm:"repeat(3,1fr)",lg:"repeat(6,1fr)"},boxShadow:"0 8px 35px #344B3910"}}>
          <Metric icon={Users} label="Total users" value="1,250" note="Registered accounts" color="#628C7B"/>
          <Metric icon={Building2} label="Companies" value="48" note="Registered partners" color="#C49A52"/>
          <Metric icon={Droplets} label="Total devices" value="980" note="Registered geysers" color="#668A9A"/>
          <Metric icon={Wifi} label="Connected" value="925" note="Communicating devices" color="#628C7B"/>
          <Metric icon={WifiOff} label="Offline" value="55" note="Not communicating" color="#B96F5D"/>
          <Metric icon={ShieldAlert} label="Open alerts" value="24" note="Require attention" color="#B96F5D"/>
        </Box>

        {/* NETWORK AND SAFETY */}
        <Box sx={{display:"grid",gridTemplateColumns:{xs:"1fr",lg:"1.05fr 1fr"},gap:3,mt:4}}>
          <Box sx={{bgcolor:"#263F39",color:"#fff",borderRadius:"35px 35px 90px 35px",p:{xs:3,md:4},overflow:"hidden"}}>
            <Typography sx={{fontSize:10,letterSpacing:2,color:"#A9BDAE",fontWeight:800}}>DEVICE CONNECTIVITY</Typography>
            <Typography sx={{fontSize:23,fontWeight:800,mt:.7}}>Network health</Typography>
            <Box sx={{display:"grid",gridTemplateColumns:{xs:"1fr",sm:"1fr 1fr"},alignItems:"center",gap:2,mt:3}}>
              <NetworkGauge/>
              <Box>
                <Typography sx={{fontSize:10,color:"#B5C5B7"}}>CONNECTED DEVICES</Typography>
                <Typography sx={{fontSize:28,fontWeight:850}}>925</Typography>
                <Typography sx={{fontSize:10,color:"#B5C5B7",mt:2}}>OFFLINE DEVICES</Typography>
                <Typography sx={{fontSize:27,fontWeight:850,color:"#E8C98D"}}>55</Typography>
                <Typography sx={{fontSize:9,color:"#B5C5B7",mt:2}}>Based on sample device connectivity data</Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{bgcolor:"#FFFEFA",borderRadius:"35px 35px 35px 85px",p:{xs:3,md:4},boxShadow:"0 8px 35px #344B3910"}}>
            <Typography sx={{fontSize:10,letterSpacing:2,color:"#92998E",fontWeight:800}}>SAFETY INTELLIGENCE</Typography>
            <Typography sx={{fontSize:23,fontWeight:800,mt:.7}}>Alert overview</Typography>
            <Typography sx={{fontSize:11,color:"#92968D",mt:.5}}>Current open safety events</Typography>
            <Box sx={{display:"flex",justifyContent:"space-around",mt:3,gap:2}}>
              <Box sx={{textAlign:"center"}}>
                <Box sx={{width:105,height:105,borderRadius:"50%",bgcolor:"#F4E5E1",border:"8px solid #F8EFEB",display:"grid",placeItems:"center"}}>
                  <Typography sx={{fontSize:34,fontWeight:850,color:"#B96F5D"}}>06</Typography>
                </Box>
                <Typography sx={{fontSize:11,fontWeight:750,mt:1.5}}>Critical</Typography>
                <Typography sx={{fontSize:9,color:"#92968D"}}>Priority review</Typography>
              </Box>
              <Box sx={{textAlign:"center"}}>
                <Box sx={{width:105,height:105,borderRadius:"50%",bgcolor:"#F7EEDB",border:"8px solid #FBF6EB",display:"grid",placeItems:"center"}}>
                  <Typography sx={{fontSize:34,fontWeight:850,color:"#A77A31"}}>18</Typography>
                </Box>
                <Typography sx={{fontSize:11,fontWeight:750,mt:1.5}}>Warnings</Typography>
                <Typography sx={{fontSize:9,color:"#92968D"}}>Needs monitoring</Typography>
              </Box>
            </Box>
            <Button onClick={()=>{setActiveNav("Alerts");scrollToSection("alerts");}} fullWidth sx={{mt:2,bgcolor:"#F3F0E6",borderRadius:20,color:"#527C70",fontSize:10,textTransform:"none"}}>Open alert centre <ArrowRight size={13}/></Button>
          </Box>
        </Box>

        {/* DEVICE MANAGEMENT */}
        <Box id="devices" sx={{mt:5,scrollMarginTop:20}}>
          <Heading eyebrow="DEVICE REGISTRY" title="Registered monitoring devices" action={<Button onClick={()=>setActiveNav("Devices")} endIcon={<ArrowRight size={14}/>} sx={{color:"#527C70",textTransform:"none",fontSize:10}}>Device management</Button>}/>
          <Box sx={{bgcolor:"#FFFEFA",borderRadius:7,p:{xs:2,md:3},boxShadow:"0 8px 35px #344B3908"}}>
            <Box sx={{display:"flex",justifyContent:"space-between",gap:2,flexWrap:"wrap",mb:2.5}}>
              <TextField size="small" placeholder="Search device ID, company or location" value={query} onChange={e=>setQuery(e.target.value)} sx={{width:{xs:"100%",sm:320},"& .MuiOutlinedInput-root":{borderRadius:20,bgcolor:"#F7F6F0",fontSize:11}}} InputProps={{startAdornment:<InputAdornment position="start"><Search size={15}/></InputAdornment>}}/>
              <Select size="small" value={filter} onChange={e=>setFilter(e.target.value)} sx={{minWidth:140,borderRadius:20,fontSize:11}}>
                {["All","Connected","Warning","Offline"].map(v=><MenuItem key={v} value={v}>{v} devices</MenuItem>)}
              </Select>
            </Box>
            {filteredDevices.map((d,i)=>(
              <Box key={d.id} sx={{display:"grid",gridTemplateColumns:{xs:"1fr auto",md:"1.1fr 1fr .8fr .7fr .7fr auto"},alignItems:"center",gap:1.5,p:2,mb:1,borderRadius:5,bgcolor:i%2===0?"#F7F7F1":"#FFFEFA",border:"1px solid #F0F0E8"}}>
                <Box sx={{display:"flex",alignItems:"center",gap:1.5}}>
                  <Box sx={{width:38,height:38,borderRadius:"50% 50% 50% 12px",bgcolor:"#DCE5D9",color:"#527C70",display:"grid",placeItems:"center"}}><Server size={17}/></Box>
                  <Box>
                    <Typography sx={{fontSize:11,fontWeight:850}}>{d.id}</Typography>
                    <Typography sx={{fontSize:9,color:"#92968D"}}>{d.company} · {d.companyId}</Typography>
                  </Box>
                </Box>
                <Box sx={{display:{xs:"none",md:"block"}}}>
                  <Typography sx={{fontSize:9,color:"#92968D"}}>Registered region</Typography>
                  <Typography sx={{fontSize:10,fontWeight:700}}>{d.location}</Typography>
                </Box>
                <Box sx={{display:{xs:"none",md:"block"}}}>
                  <Typography sx={{fontSize:9,color:"#92968D"}}>Temperature</Typography>
                  <Typography sx={{fontSize:11,fontWeight:750}}>{d.temp}</Typography>
                </Box>
                <Box sx={{display:{xs:"none",md:"block"}}}>
                  <Typography sx={{fontSize:9,color:"#92968D"}}>Pressure</Typography>
                  <Typography sx={{fontSize:11,fontWeight:750}}>{d.pressure}</Typography>
                </Box>
                <Box sx={{display:{xs:"none",md:"block"}}}>
                  <Typography sx={{fontSize:9,color:"#92968D"}}>Signal</Typography>
                  <Typography sx={{fontSize:11,fontWeight:750}}>{d.signal}%</Typography>
                </Box>
                <Status value={d.status}/>
              </Box>
            ))}
            {filteredDevices.length===0&&<Typography sx={{textAlign:"center",py:4,color:"#92968D",fontSize:12}}>No matching devices found.</Typography>}
            <Typography sx={{fontSize:9,color:"#92968D",mt:2}}>Showing sample records. Actual device inventory will come from the backend.</Typography>
          </Box>
        </Box>

        {/* ALERT CENTRE */}
        <Box id="alerts" sx={{mt:5,scrollMarginTop:20}}>
          <Heading eyebrow="SAFETY RESPONSE CENTRE" title="Platform safety alerts" action={<Select size="small" value={alertFilter} onChange={e=>setAlertFilter(e.target.value)} sx={{borderRadius:20,fontSize:10,minWidth:130}}>{["All","Critical","Warning","Resolved"].map(v=><MenuItem key={v} value={v}>{v}</MenuItem>)}</Select>}/>
          <Box sx={{bgcolor:"#FFFEFA",borderRadius:"30px",p:{xs:2,md:3},boxShadow:"0 8px 35px #344B3908"}}>
            {filteredAlerts.map((a,i)=>(
              <Box key={a.id} sx={{display:"grid",gridTemplateColumns:"42px 1fr auto",gap:1.5,alignItems:"center",py:2,borderBottom:i===filteredAlerts.length-1?"none":"1px solid #EFF0E9"}}>
                <Box sx={{width:37,height:37,borderRadius:"50%",bgcolor:a.level==="Critical"?"#F4E5E1":a.level==="Resolved"?"#E5EFE7":"#F7EEDB",color:a.level==="Critical"?"#B96F5D":a.level==="Resolved"?"#42745A":"#A77A31",display:"grid",placeItems:"center"}}>
                  {a.level==="Critical"?<AlertTriangle size={17}/>:a.level==="Resolved"?<CircleCheck size={17}/>:<ShieldAlert size={17}/>}
                </Box>
                <Box>
                  <Typography sx={{fontSize:11,fontWeight:800}}>{a.title}</Typography>
                  <Typography sx={{fontSize:9,color:"#92968D",mt:.5}}>{a.id} · {a.device} · {a.company}</Typography>
                  <Typography sx={{fontSize:9,color:"#A2A69B",mt:.5}}>{a.time} · {a.category}</Typography>
                </Box>
                <Status value={a.level}/>
              </Box>
            ))}
            {filteredAlerts.length===0&&<Typography sx={{py:3,textAlign:"center",fontSize:12,color:"#92968D"}}>No alerts in this category.</Typography>}
          </Box>
        </Box>

        {/* COMPANY ANALYTICS */}
        <Box id="companies" sx={{display:"grid",gridTemplateColumns:{xs:"1fr",lg:"1fr 1fr"},gap:3,mt:5,scrollMarginTop:20}}>
          <Box sx={{bgcolor:"#FFFEFA",borderRadius:"35px 35px 85px 35px",p:3}}>
            <Heading eyebrow="ORGANISATION INSIGHTS" title="Company distribution"/>
            <Box sx={{display:"flex",alignItems:"center",gap:3,flexWrap:"wrap"}}>
              <Box sx={{width:150,height:150,borderRadius:"50%",background:"conic-gradient(#C49A52 0 42%,#628C7B 42% 73%,#8C9D83 73% 91%,#B7B6A9 91% 100%)",p:2,flexShrink:0}}>
                <Box sx={{width:"100%",height:"100%",borderRadius:"50%",bgcolor:"#FFFEFA",display:"grid",placeItems:"center",textAlign:"center"}}>
                  <Box><Typography sx={{fontSize:28,fontWeight:850}}>980</Typography><Typography sx={{fontSize:9,color:"#92968D"}}>DEVICES</Typography></Box>
                </Box>
              </Box>
              <Box sx={{flex:1,minWidth:150}}>
                {companies.map(c=>(
                  <Box key={c.id} sx={{mb:1.8}}>
                    <Box sx={{display:"flex",justifyContent:"space-between",mb:.5}}>
                      <Typography sx={{fontSize:10,fontWeight:750}}>{c.name}</Typography>
                      <Typography sx={{fontSize:10,color:"#92968D"}}>{c.devices}</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={c.share} sx={{height:6,borderRadius:10,bgcolor:"#EFF0E9","& .MuiLinearProgress-bar":{bgcolor:["#C49A52","#628C7B","#8C9D83","#B7B6A9"][companies.indexOf(c)],borderRadius:10}}}/>
                    <Typography sx={{fontSize:9,color:"#92968D",mt:.4}}>{c.id} · {c.users} users</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

          <Box sx={{bgcolor:"#DCE5D9",borderRadius:"85px 35px 35px 35px",p:3}}>
            <Typography sx={{fontSize:10,letterSpacing:2,color:"#819082",fontWeight:800}}>SENSOR MONITORING</Typography>
            <Typography sx={{fontSize:23,fontWeight:800,mt:.7}}>Sensor reporting status</Typography>
            <Typography sx={{fontSize:10,color:"#778778",mt:.5}}>Sample reporting availability across the platform</Typography>
            {[
              ["Temperature sensors",96,Thermometer],
              ["Pressure sensors",91,Gauge],
              ["Water-level sensors",88,Waves],
              ["Communication modules",94,Radio]
            ].map(([label,value,Icon])=>(
              <Box key={label} sx={{mt:2.5}}>
                <Box sx={{display:"flex",justifyContent:"space-between",alignItems:"center",mb:.8}}>
                  <Box sx={{display:"flex",alignItems:"center",gap:1}}><Icon size={14}/><Typography sx={{fontSize:10,fontWeight:700}}>{label}</Typography></Box>
                  <Typography sx={{fontSize:11,fontWeight:850}}>{value}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={value} sx={{height:6,borderRadius:10,bgcolor:"#C5D2C4","& .MuiLinearProgress-bar":{bgcolor:"#527C70",borderRadius:10}}}/>
              </Box>
            ))}
          </Box>
        </Box>

        {/* MAINTENANCE AND ACTIVITY */}
        <Box id="maintenance" sx={{display:"grid",gridTemplateColumns:{xs:"1fr",lg:"1fr 1fr"},gap:3,mt:5,scrollMarginTop:20}}>
          <Box sx={{bgcolor:"#FFFEFA",borderRadius:"35px 85px 35px 35px",p:3}}>
            <Heading eyebrow="PREVENTIVE CARE" title="Maintenance planner"/>
            {maintenance.map((m,i)=>(
              <Box key={m.id} sx={{display:"flex",alignItems:"center",gap:2,py:1.8,borderBottom:i===2?"none":"1px solid #EFF0E9"}}>
                <Box sx={{width:43,height:43,borderRadius:"50%",bgcolor:i===0?"#F4E5E1":"#DCE5D9",color:i===0?"#B96F5D":"#527C70",display:"grid",placeItems:"center"}}><CalendarDays size={18}/></Box>
                <Box sx={{flex:1}}>
                  <Typography sx={{fontSize:11,fontWeight:800}}>{m.task}</Typography>
                  <Typography sx={{fontSize:9,color:"#92968D",mt:.4}}>{m.id} · {m.date}</Typography>
                </Box>
                <Status value={m.status}/>
              </Box>
            ))}
          </Box>

          <Box sx={{bgcolor:"#263F39",color:"#fff",borderRadius:"85px 35px 35px 35px",p:3}}>
            <Heading eyebrow="PLATFORM RECORDS" title="Recent activity"/>
            {activities.map((a,i)=>(
              <Box key={a.title} sx={{display:"flex",gap:1.8,py:1.6,borderBottom:i===3?"none":"1px solid #FFFFFF13"}}>
                <Box sx={{width:9,height:9,borderRadius:"50%",bgcolor:a.color,mt:.7,flexShrink:0,boxShadow:`0 0 0 5px ${a.color}20`}}/>
                <Box sx={{flex:1}}>
                  <Typography sx={{fontSize:11,fontWeight:750}}>{a.title}</Typography>
                  <Typography sx={{fontSize:10,color:"#B7C5B8",mt:.4}}>{a.detail}</Typography>
                </Box>
                <Typography sx={{fontSize:9,color:"#9EAEA0",whiteSpace:"nowrap"}}>{a.time}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* QUICK ACTIONS */}
        <Box id="users" sx={{mt:5,scrollMarginTop:20}}>
          <Heading eyebrow="ADMINISTRATOR TOOLS" title="Quick actions"/>
          <Box sx={{display:"grid",gridTemplateColumns:{xs:"repeat(2,1fr)",md:"repeat(4,1fr)"},gap:2}}>
            {[
              ["Manage users","Accounts and access",Users],
              ["Manage companies","Company directory",Building2],
              ["Manage devices","Device registry",Droplets],
              ["Platform reports","Analytics and reports",FileBarChart]
            ].map(([title,desc,Icon])=>(
              <Box key={title} onClick={()=>setActiveNav(title)} sx={{cursor:"pointer",bgcolor:"#FFFEFA",p:2.2,borderRadius:"25px 25px 25px 8px",display:"flex",alignItems:"center",gap:1.5,"&:hover":{transform:"translateY(-3px)",boxShadow:"0 10px 25px #344B3915"}}}>
                <Box sx={{width:42,height:42,borderRadius:"50%",bgcolor:"#DCE5D9",color:"#527C70",display:"grid",placeItems:"center",flexShrink:0}}><Icon size={18}/></Box>
                <Box><Typography sx={{fontSize:11,fontWeight:800}}>{title}</Typography><Typography sx={{fontSize:9,color:"#92968D",mt:.3}}>{desc}</Typography></Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{borderTop:"1px solid #E2E4DA",mt:5,pt:2,display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:1}}>
          <Typography sx={{fontSize:9,color:"#92968D"}}>GEYSERGUARD · Intelligent Monitoring. Proactive Protection.</Typography>
          <Typography sx={{fontSize:9,color:"#92968D"}}>Platform administration · Demonstration data</Typography>
        </Box>
      </Box>
    </Box>
  );
}
