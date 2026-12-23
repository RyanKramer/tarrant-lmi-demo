/* Tarrant County LMI demo — data layer.
   Occupation titles, SOC codes, industry clusters, typical entry-level education,
   2025–2035 projected change and median wages are transcribed from WSTC's
   "Proposed 2025–2035 Target Occupations List" (posted for public comment, Dec 2026).
   All other figures (job postings, skills, entry wages, city splits, monthly series)
   are ILLUSTRATIVE SAMPLE DATA generated for this demonstration. */
(function () {
  "use strict";

  // cluster, soc, title, edu, change, pct, medianAnnual, medianHourly
  const RAW = [
["Administrative Support & Sales","11-3012","Administrative Services Managers","Bachelor's degree",157,11,112590,54.13],
["Administrative Support & Sales","43-6011","Executive Secretaries and Executive Administrative Assistants","High school diploma or equiv.",204,10,71304,34.28],
["Administrative Support & Sales","41-1012","First-Line Supervisors of Non-Retail Sales Workers","High school diploma or equiv.",144,11,69526,33.43],
["Administrative Support & Sales","43-1011","First-Line Supervisors of Office and Administrative Support Workers","High school diploma or equiv.",616,5,65928,31.70],
["Administrative Support & Sales","41-3021","Insurance Sales Agents","High school diploma or equiv.",313,13,49710,23.90],
["Administrative Support & Sales","13-1121","Meeting, Convention, and Event Planners","Bachelor's degree",101,14,54174,26.05],
["Administrative Support & Sales","43-5061","Production, Planning, and Expediting Clerks","High school diploma or equiv.",149,6,53026,25.49],
["Administrative Support & Sales","11-9141","Property, Real Estate, and Community Association Managers","High school diploma or equiv.",367,20,64553,31.03],
["Administrative Support & Sales","11-9151","Social and Community Service Managers","Bachelor's degree",81,10,71368,34.31],
["Administrative Support & Sales","11-2022","Sales Managers","Bachelor's degree",571,10,125125,60.16],
["Administrative Support & Sales","41-3091","Sales Representatives of Services","High school diploma or equiv.",724,10,56428,27.13],
["Aviation & Aerospace","49-3011","Aircraft Mechanics and Service Technicians","Postsecondary nondegree award",94,2,91065,43.78],
["Aviation & Aerospace","53-2011","Airline Pilots, Copilots, and Flight Engineers","Bachelor's degree",214,6,234583,112.78],
["Aviation & Aerospace","53-2012","Commercial Pilots","High school diploma or equiv.",5,1,195437,93.96],
["Aviation & Aerospace","53-2031","Flight Attendants","High school diploma or equiv.",495,10,65585,31.53],
["Business & Financial Operations","13-2011","Accountants and Auditors","Bachelor's degree",978,14,74697,35.91],
["Business & Financial Operations","13-1199","Business Operations Specialists, All Other","Bachelor's degree",515,7,77338,37.18],
["Business & Financial Operations","13-1028","Buyers and Purchasing Agents","Bachelor's degree",360,11,74070,35.61],
["Business & Financial Operations","11-1011","Chief Executives","Bachelor's degree",174,9,289796,139.32],
["Business & Financial Operations","13-1041","Compliance Officers","Bachelor's degree",194,8,70481,33.89],
["Business & Financial Operations","13-2051","Financial and Investment Analysts","Bachelor's degree",350,15,86262,41.47],
["Business & Financial Operations","11-1021","General and Operations Managers","Bachelor's degree",3090,10,100717,48.42],
["Business & Financial Operations","11-3121","Human Resources Managers","Bachelor's degree",143,8,122806,59.04],
["Business & Financial Operations","13-1071","Human Resources Specialists","Bachelor's degree",805,12,59616,28.66],
["Business & Financial Operations","13-2072","Loan Officers","Bachelor's degree",30,1,57433,27.61],
["Business & Financial Operations","13-1111","Management Analysts","Bachelor's degree",556,17,90334,43.43],
["Business & Financial Operations","13-1161","Market Research Analysts and Marketing Specialists","Bachelor's degree",560,14,61325,29.48],
["Business & Financial Operations","11-2021","Marketing Managers","Bachelor's degree",296,10,133193,64.03],
["Business & Financial Operations","15-2031","Operations Research Analysts","Bachelor's degree",204,20,91934,44.20],
["Business & Financial Operations","13-2052","Personal Financial Advisors","Bachelor's degree",589,32,85195,40.96],
["Business & Financial Operations","13-1082","Project Management Specialists","Bachelor's degree",1066,13,89281,42.92],
["Business & Financial Operations","41-3031","Securities, Commodities, and Financial Services Sales Agents","Bachelor's degree",562,18,74730,35.93],
["Construction & Skilled Trades","47-2031","Carpenters","High school diploma or equiv.",527,21,48872,23.50],
["Construction & Skilled Trades","47-2051","Cement Masons and Concrete Finishers","No formal educational credential",215,10,49215,23.66],
["Construction & Skilled Trades","11-9021","Construction Managers","Bachelor's degree",658,18,99934,48.05],
["Construction & Skilled Trades","49-9051","Electrical Power-Line Installers and Repairers","High school diploma or equiv.",253,27,74935,36.03],
["Construction & Skilled Trades","47-2111","Electricians","High school diploma or equiv.",1160,19,56982,27.40],
["Construction & Skilled Trades","47-1011","First-Line Supervisors of Construction Trades and Extraction Workers","High school diploma or equiv.",952,16,75248,36.18],
["Construction & Skilled Trades","51-1011","First-Line Supervisors of Production and Operating Workers","High school diploma or equiv.",310,6,63622,30.59],
["Construction & Skilled Trades","51-4041","Machinists","High school diploma or equiv.",53,3,57092,27.45],
["Construction & Skilled Trades","19-5011","Occupational Health and Safety Specialists","Bachelor's degree",158,16,74656,35.89],
["Construction & Skilled Trades","47-2073","Operating Engineers and Other Construction Equipment Operators","High school diploma or equiv.",511,15,50402,24.23],
["Construction & Skilled Trades","47-2152","Plumbers, Pipefitters, and Steamfitters","High school diploma or equiv.",513,17,59033,28.38],
["Construction & Skilled Trades","47-2211","Sheet Metal Workers","High school diploma or equiv.",116,12,56692,27.26],
["Construction & Skilled Trades","47-2221","Structural Iron and Steel Workers","High school diploma or equiv.",79,10,50869,24.46],
["Construction & Skilled Trades","51-2041","Structural Metal Fabricators and Fitters","High school diploma or equiv.",-11,-3,49336,23.72],
["Construction & Skilled Trades","51-4121","Welders, Cutters, Solderers, and Brazers","High school diploma or equiv.",324,9,48652,23.39],
["Educational & Training","25-2023","Career/Technical Education Teachers, Middle School","Bachelor's degree",-3,-1,63945,30.74],
["Educational & Training","25-2032","Career/Technical Education Teachers, Secondary School","Bachelor's degree",-23,-2,66683,32.06],
["Educational & Training","25-2022","Middle School Teachers, Except Special and Career/Technical Education","Bachelor's degree",40,1,64221,30.88],
["Educational & Training","25-2031","Secondary School Teachers, Except Special and Career/Technical Education","Bachelor's degree",117,2,64056,30.80],
["Educational & Training","25-3099","Teachers and Instructors, All Other","Bachelor's degree",52,0,36758,17.67],
["Educational & Training","13-1151","Training and Development Specialists","Bachelor's degree",455,15,63406,30.48],
["Engineering & Architecture","17-2011","Aerospace Engineers","Bachelor's degree",24,2,132755,63.82],
["Engineering & Architecture","17-3011","Architectural and Civil Drafters","Associate's degree",114,13,61046,29.35],
["Engineering & Architecture","11-9041","Architectural and Engineering Managers","Bachelor's degree",113,7,165986,79.80],
["Engineering & Architecture","17-2051","Civil Engineers","Bachelor's degree",254,12,95506,45.92],
["Engineering & Architecture","17-2071","Electrical Engineers","Bachelor's degree",177,15,101868,48.97],
["Engineering & Architecture","17-2072","Electronics Engineers, Except Computer","Bachelor's degree",44,5,123750,59.50],
["Engineering & Architecture","17-2112","Industrial Engineers","Bachelor's degree",375,12,103182,49.61],
["Engineering & Architecture","17-2141","Mechanical Engineers","Bachelor's degree",214,14,101806,48.95],
["Engineering & Architecture","41-9031","Sales Engineers","Bachelor's degree",85,10,118196,56.83],
["Engineering & Architecture","17-3031","Surveying and Mapping Technicians","High school diploma or equiv.",57,16,46966,22.58],
["Engineering & Architecture","17-1022","Surveyors","Bachelor's degree",56,14,61948,29.78],
["Film, TV, & Media","27-4011","Audio and Video Technicians","Postsecondary nondegree award",72,22,47455,22.82],
["Film, TV, & Media","27-4031","Camera Operators, Television, Video, and Film","Bachelor's degree",58,37,57995,27.88],
["Film, TV, & Media","27-4032","Film and Video Editors","Bachelor's degree",63,63,54269,26.09],
["Film, TV, & Media","27-1024","Graphic Designers","Bachelor's degree",123,7,60042,28.87],
["Film, TV, & Media","27-4099","Media and Communication Equipment Workers, All Other","High school diploma or equiv.",8,29,90484,43.50],
["Film, TV, & Media","27-2012","Producers and Directors","Bachelor's degree",243,37,65501,31.49],
["Film, TV, & Media","27-3031","Public Relations Specialists","Bachelor's degree",161,11,58198,27.98],
["Food Preparation & Serving","35-1011","Chefs and Head Cooks","High school diploma or equiv.",197,16,51758,24.88],
["Food Preparation & Serving","11-9051","Food Service Managers","High school diploma or equiv.",269,15,58682,28.21],
["Health Care & Social Assistance","21-1021","Child, Family, and School Social Workers","Bachelor's degree",114,8,53219,25.59],
["Health Care & Social Assistance","29-2018","Clinical Laboratory Technologists and Technicians","Bachelor's degree",255,11,61278,29.46],
["Health Care & Social Assistance","29-1292","Dental Hygienists","Associate's degree",135,9,93147,44.78],
["Health Care & Social Assistance","29-2032","Diagnostic Medical Sonographers","Associate's degree",108,25,95484,45.91],
["Health Care & Social Assistance","29-2099","Health Technologists and Technicians, All Other","Postsecondary nondegree award",100,9,49864,23.97],
["Health Care & Social Assistance","27-3091","Interpreters and Translators","Bachelor's degree",5,2,54913,26.40],
["Health Care & Social Assistance","29-2061","Licensed Practical and Licensed Vocational Nurses","Postsecondary nondegree award",444,12,62717,30.15],
["Health Care & Social Assistance","31-9011","Massage Therapists","Postsecondary nondegree award",191,29,52903,25.43],
["Health Care & Social Assistance","11-9111","Medical and Health Services Managers","Bachelor's degree",1100,25,112092,53.89],
["Health Care & Social Assistance","31-9092","Medical Assistants","Postsecondary nondegree award",1138,20,41737,20.07],
["Health Care & Social Assistance","29-2072","Medical Records Specialists","Postsecondary nondegree award",181,12,49796,23.94],
["Health Care & Social Assistance","31-2011","Occupational Therapy Assistants","Associate's degree",69,23,75517,36.31],
["Health Care & Social Assistance","29-2057","Ophthalmic Medical Technicians","Postsecondary nondegree award",97,22,50473,24.27],
["Health Care & Social Assistance","31-2021","Physical Therapist Assistants","Associate's degree",167,24,71789,34.51],
["Health Care & Social Assistance","29-2034","Radiologic Technologists and Technicians","Associate's degree",185,14,80905,38.90],
["Health Care & Social Assistance","29-1141","Registered Nurses","Bachelor's degree",2719,13,98767,47.48],
["Health Care & Social Assistance","29-1126","Respiratory Therapists","Associate's degree",178,19,80304,38.61],
["Health Care & Social Assistance","21-1018","Substance Abuse, Behavioral Disorder, and Mental Health Counselors","Bachelor's degree",364,26,55390,26.63],
["Health Care & Social Assistance","29-2055","Surgical Technologists","Postsecondary nondegree award",86,11,76767,36.91],
["Information Technology","11-3021","Computer and Information Systems Managers","Bachelor's degree",897,17,154231,74.15],
["Information Technology","15-1241","Computer Network Architects","Bachelor's degree",194,16,119216,57.32],
["Information Technology","15-1211","Computer Systems Analysts","Bachelor's degree",468,16,107334,51.60],
["Information Technology","15-1232","Computer User Support Specialists","Some college, no degree",245,7,53565,25.75],
["Information Technology","15-2051","Data Scientists","Bachelor's degree",503,32,108744,52.28],
["Information Technology","15-1212","Information Security Analysts","Bachelor's degree",347,30,118788,57.11],
["Information Technology","15-1252","Software Developers","Bachelor's degree",2191,21,121486,58.41],
["Information Technology","15-1253","Software Quality Assurance Analysts and Testers","Bachelor's degree",217,17,95054,45.70],
["Information Technology","15-1255","Web and Digital Interface Designers","Bachelor's degree",77,17,83098,39.95],
["Installation, Maintenance, & Repair","49-3021","Automotive Body and Related Repairers","High school diploma or equiv.",132,11,54920,26.40],
["Installation, Maintenance, & Repair","49-3023","Automotive Service Technicians and Mechanics","Postsecondary nondegree award",675,14,51096,24.57],
["Installation, Maintenance, & Repair","49-3031","Bus and Truck Mechanics and Diesel Engine Specialists","High school diploma or equiv.",239,10,59552,28.63],
["Installation, Maintenance, & Repair","11-3013","Facilities Managers","Bachelor's degree",88,10,103046,49.54],
["Installation, Maintenance, & Repair","49-1011","First-Line Supervisors of Mechanics, Installers, and Repairers","High school diploma or equiv.",493,10,72194,34.71],
["Installation, Maintenance, & Repair","49-9021","Heating, Air Conditioning, and Refrigeration Mechanics and Installers","Postsecondary nondegree award",523,20,55675,26.77],
["Installation, Maintenance, & Repair","49-9041","Industrial Machinery Mechanics","High school diploma or equiv.",680,19,60581,29.13],
["Installation, Maintenance, & Repair","49-9071","Maintenance and Repair Workers, General","High school diploma or equiv.",1312,14,43017,20.68],
["Installation, Maintenance, & Repair","49-9062","Medical Equipment Repairers","Associate's degree",42,11,59233,28.48],
["Installation, Maintenance, & Repair","49-3042","Mobile Heavy Equipment Mechanics, Except Engines","High school diploma or equiv.",202,16,60608,29.14],
["Installation, Maintenance, & Repair","49-2098","Security and Fire Alarm Systems Installers","High school diploma or equiv.",137,16,50125,24.10],
["Installation, Maintenance, & Repair","49-9081","Wind Turbine Service Technicians","Postsecondary nondegree award",45,29,56172,27.01],
["Legal & Public Safety","33-3012","Correctional Officers and Jailers","High school diploma or equiv.",1,0,58317,28.04],
["Legal & Public Safety","33-2011","Firefighters","Postsecondary nondegree award",188,8,64147,30.84],
["Legal & Public Safety","23-2011","Paralegals and Legal Assistants","Associate's degree",112,8,54812,26.35],
["Legal & Public Safety","29-2043","Paramedics","Postsecondary nondegree award",77,13,58457,28.10],
["Legal & Public Safety","33-3051","Police and Sheriff's Patrol Officers","High school diploma or equiv.",281,7,90499,43.51],
["Transportation & Logistics","53-3052","Bus Drivers, Transit and Intercity","High school diploma or equiv.",12,2,63565,30.56],
["Transportation & Logistics","53-1047","First-Line Supervisors of Transportation and Material Moving Workers","High school diploma or equiv.",482,9,58066,27.92],
["Transportation & Logistics","53-3032","Heavy and Tractor-Trailer Truck Drivers","Postsecondary nondegree award",1813,12,56501,27.16],
["Transportation & Logistics","11-3051","Industrial Production Managers","Bachelor's degree",88,5,127072,61.09],
["Transportation & Logistics","13-1081","Logisticians","Bachelor's degree",337,19,73622,35.39],
["Transportation & Logistics","11-3071","Transportation, Storage, and Distribution Managers","High school diploma or equiv.",215,8,98458,47.34]
  ];

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function rnd(seed) { let x = seed || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }

  const SKILLS = {
    "Administrative Support & Sales": ["Microsoft Excel","Customer Service","Scheduling","Communication","Salesforce CRM","Records Management","Negotiation","Bilingual (Spanish)"],
    "Aviation & Aerospace": ["FAA Regulations","Aircraft Maintenance","Safety Procedures","Avionics","Preventive Maintenance","Blueprint Reading","Inspection","Hydraulics"],
    "Business & Financial Operations": ["Microsoft Excel","Financial Analysis","Project Management","Budgeting","SQL","Data Analysis","Communication","Stakeholder Management"],
    "Construction & Skilled Trades": ["Blueprint Reading","OSHA Safety","Hand & Power Tools","Welding","Electrical Systems","Plumbing","Project Scheduling","Forklift Operation"],
    "Educational & Training": ["Lesson Planning","Classroom Management","Curriculum Development","Instructional Design","Student Assessment","Learning Management Systems","Communication","Special Education"],
    "Engineering & Architecture": ["AutoCAD","Project Management","SolidWorks","MATLAB","Civil Engineering","Quality Assurance","Revit","Technical Drawing"],
    "Film, TV, & Media": ["Adobe Premiere Pro","Video Production","Adobe Photoshop","Storytelling","Social Media","Audio Engineering","Adobe After Effects","Content Strategy"],
    "Food Preparation & Serving": ["Food Safety (ServSafe)","Menu Planning","Inventory Management","Staff Supervision","Customer Service","Cost Control","Scheduling","Catering"],
    "Health Care & Social Assistance": ["Patient Care","Electronic Health Records","Basic Life Support (BLS)","Care Planning","HIPAA Compliance","Medication Administration","Case Management","Bilingual (Spanish)"],
    "Information Technology": ["SQL","Python","Cloud Computing (AWS/Azure)","Information Security","Java","Project Management","Linux","Agile Methodology"],
    "Installation, Maintenance, & Repair": ["Preventive Maintenance","Troubleshooting","HVAC Systems","Electrical Systems","Hydraulics","Welding","Blueprint Reading","Diesel Engines"],
    "Legal & Public Safety": ["Emergency Response","Report Writing","CPR","Legal Research","Crisis Intervention","Public Safety","Communication","Case Documentation"],
    "Transportation & Logistics": ["Supply Chain","Inventory Management","Warehouse Management Systems","CDL Class A","Logistics Planning","Forklift Operation","Route Planning","SAP"]
  };
  const CERTS = {
    "Administrative Support & Sales": ["Microsoft Office Specialist","Certified Administrative Professional (CAP)"],
    "Aviation & Aerospace": ["FAA Airframe & Powerplant (A&P) Certificate","FAA Commercial Pilot Certificate"],
    "Business & Financial Operations": ["CPA (for accountants)","Project Management Professional (PMP)"],
    "Construction & Skilled Trades": ["OSHA 30-Hour Construction","Texas Journeyman/Master trade license (where applicable)"],
    "Educational & Training": ["Texas Educator Certification","ATD / trainer credentials (optional)"],
    "Engineering & Architecture": ["Engineer-in-Training (FE)","Professional Engineer (PE) license"],
    "Film, TV, & Media": ["Adobe Certified Professional","OSHA safety training for sets"],
    "Food Preparation & Serving": ["ServSafe Food Protection Manager","TABC seller-server (optional)"],
    "Health Care & Social Assistance": ["Texas licensure (e.g., RN, LVN) where required","Basic Life Support (BLS)"],
    "Information Technology": ["CompTIA Security+","AWS Certified Solutions Architect"],
    "Installation, Maintenance, & Repair": ["EPA Section 608 (HVAC)","ASE certification (automotive)"],
    "Legal & Public Safety": ["TCOLE peace officer license","Texas EMT/Paramedic certification"],
    "Transportation & Logistics": ["Commercial Driver's License (CDL)","Certified Logistics Associate (CLA)"]
  };
  const EXP = { "No formal educational credential": "None required", "High school diploma or equiv.": "None to less than 5 years", "Postsecondary nondegree award": "None", "Some college, no degree": "None", "Associate's degree": "None", "Bachelor's degree": "Less than 5 years (varies by role)" };

  const occupations = RAW.map(r => {
    const [cluster, soc, title, edu, change, pct, medAnnual, medHourly] = r;
    const R = rnd(hash(soc + title));
    const openings = Math.max(12, Math.round(Math.abs(change) * (0.55 + R() * 0.5) + medAnnual / 900 + 40));
    const emp2025 = Math.max(60, Math.round(Math.abs(change) / Math.max(Math.abs(pct), 1) * 100 * (0.9 + R() * 0.3)) || Math.round(openings * 9));
    const p10 = Math.round(medAnnual * (0.55 + R() * 0.08));
    const p25 = Math.round(medAnnual * (0.72 + R() * 0.06));
    const postings = Math.max(8, Math.round(openings * (1.6 + R() * 2.4)));
    const postTrend = Math.round((R() * 30 - 10) * 10) / 10;
    const sk = SKILLS[cluster];
    const start = Math.floor(R() * 3);
    const skills = [0,1,2,3,4].map(i => ({ name: sk[(start + i) % sk.length], share: Math.round(62 - i * 8 - R() * 6) }));
    return { cluster, soc, title, edu, change, pct, medAnnual, medHourly, openings, emp2025, p10, p25, postings, postTrend, skills,
      certs: CERTS[cluster], exp: EXP[edu] || "Varies", hist: historySeries(emp2025, pct, R) };
  });

  function historySeries(current, pct, R) {
    const g = pct / 100 / 10; // annualized approx from 10-yr projection
    const out = [];
    for (let y = 2020; y <= 2025; y++) {
      const back = 2025 - y;
      let v = current / Math.pow(1 + g, back);
      if (y === 2020) v *= 0.93; // illustrative pandemic dip
      out.push({ year: y, value: Math.round(v) });
    }
    return out;
  }

  const clusters = [...new Set(occupations.map(o => o.cluster))];

  // Industries (NAICS supersectors) — ILLUSTRATIVE
  const IND = [
    ["Health Care & Social Assistance","62",168400,2.9,1.18,61200,["Registered Nurses","Medical Assistants","Medical and Health Services Managers"]],
    ["Transportation & Warehousing","48-49",96400,3.4,1.62,58900,["Heavy and Tractor-Trailer Truck Drivers","Logisticians","Airline Pilots, Copilots, and Flight Engineers"]],
    ["Manufacturing (incl. Aerospace)","31-33",102700,1.6,1.21,78600,["Industrial Engineers","Aircraft Mechanics and Service Technicians","Welders, Cutters, Solderers, and Brazers"]],
    ["Retail Trade","44-45",121300,0.8,0.97,36400,["First-Line Supervisors of Non-Retail Sales Workers","General and Operations Managers","Sales Representatives of Services"]],
    ["Accommodation & Food Services","72",98700,2.2,0.94,27900,["Food Service Managers","Chefs and Head Cooks","Meeting, Convention, and Event Planners"]],
    ["Construction","23",78900,3.8,1.27,64300,["Electricians","Construction Managers","Plumbers, Pipefitters, and Steamfitters"]],
    ["Professional, Scientific & Technical Services","54",64700,3.1,0.88,91200,["Software Developers","Accountants and Auditors","Management Analysts"]],
    ["Finance & Insurance","52",52300,2.0,0.91,84300,["Financial and Investment Analysts","Personal Financial Advisors","Loan Officers"]],
    ["Educational Services","61",86100,1.1,1.03,57600,["Secondary School Teachers, Except Special and Career/Technical Education","Training and Development Specialists","Middle School Teachers, Except Special and Career/Technical Education"]],
    ["Public Administration","92",39800,0.9,0.86,68900,["Police and Sheriff's Patrol Officers","Firefighters","Compliance Officers"]],
    ["Administrative & Support Services","56",74200,1.9,1.05,41200,["Human Resources Specialists","Security and Fire Alarm Systems Installers","Maintenance and Repair Workers, General"]],
    ["Wholesale Trade","42",58900,1.4,1.24,66700,["Buyers and Purchasing Agents","Sales Representatives of Services","First-Line Supervisors of Transportation and Material Moving Workers"]],
    ["Information & Media","51",18700,1.2,0.79,82400,["Software Developers","Producers and Directors","Web and Digital Interface Designers"]],
    ["Real Estate & Rental/Leasing","53",21600,2.6,1.08,61300,["Property, Real Estate, and Community Association Managers","Maintenance and Repair Workers, General","Sales Representatives of Services"]],
    ["Utilities","22",5900,1.7,0.72,98700,["Electrical Power-Line Installers and Repairers","Industrial Machinery Mechanics","Occupational Health and Safety Specialists"]],
    ["Arts, Entertainment & Recreation","71",16400,2.4,0.83,33500,["Audio and Video Technicians","Meeting, Convention, and Event Planners","Producers and Directors"]],
    ["Other Services (incl. Repair)","81",41200,1.3,0.99,39800,["Automotive Service Technicians and Mechanics","Heating, Air Conditioning, and Refrigeration Mechanics and Installers","Massage Therapists"]],
    ["Management of Companies","55",18900,2.1,1.12,118400,["General and Operations Managers","Accountants and Auditors","Human Resources Managers"]]
  ];
  const industries = IND.map(([name, naics, emp, growth, lq, wage, leading]) => {
    const R = rnd(hash(name));
    const hist = [];
    for (let y = 2020; y <= 2025; y++) {
      let v = emp / Math.pow(1 + growth / 100, 2025 - y);
      if (y === 2020) v *= 0.92 + R() * 0.03;
      hist.push({ year: y, value: Math.round(v) });
    }
    const proj = [];
    for (let y = 2025; y <= 2030; y++) proj.push({ year: y, value: Math.round(emp * Math.pow(1 + growth / 100 * 0.85, y - 2025)) });
    return { name, naics, emp, growth, lq, wage, leading, hist, proj, postings: Math.round(emp * (0.018 + R() * 0.02)) };
  });

  // Cities / ZIPs — ILLUSTRATIVE distribution
  const CITIES = [
    ["Fort Worth", 0.455, ["76102","76104","76107","76110","76116","76132","76137","76244"]],
    ["Arlington", 0.190, ["76010","76011","76013","76017"]],
    ["North Richland Hills", 0.034, ["76180","76182"]],
    ["Mansfield", 0.035, ["76063"]],
    ["Euless", 0.028, ["76039","76040"]],
    ["Grapevine", 0.026, ["76051"]],
    ["Bedford", 0.023, ["76021","76022"]],
    ["Hurst", 0.019, ["76053"]],
    ["Keller", 0.022, ["76248"]],
    ["Haltom City", 0.022, ["76117","76137"]],
    ["Burleson (Tarrant part)", 0.018, ["76028"]],
    ["Benbrook", 0.011, ["76126"]],
    ["Other Tarrant County", 0.117, ["76008","76036","76052","76054","76108","76179","76092"]]
  ].map(([name, share, zips]) => ({ name, share, zips }));

  // Monthly economic overview — ILLUSTRATIVE
  const months = [];
  const M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const R0 = rnd(4242);
  let lf = 1152000, emp = 1106500;
  for (let y = 2021; y <= 2026; y++) {
    const last = y === 2026 ? 10 : 12;
    for (let m = 0; m < last; m++) {
      lf += 1150 + Math.round((R0() - 0.45) * 1400);
      emp += 1090 + Math.round((R0() - 0.45) * 1800);
      const unemp = lf - emp;
      months.push({ label: M[m] + " " + y, y, m, laborForce: lf, employed: emp, unemployed: unemp, rate: Math.round(unemp / lf * 1000) / 10 });
    }
  }
  // normalize latest to plausible illustrative values
  const scale = 1218400 / months[months.length - 1].laborForce;
  months.forEach(r => { r.laborForce = Math.round(r.laborForce * scale); r.employed = Math.round(r.employed * scale); r.unemployed = r.laborForce - r.employed; r.rate = Math.round(r.unemployed / r.laborForce * 1000) / 10; });

  const benchmarks = {
    unemployment: [
      { label: "Tarrant County", values: [6.4, 4.6, 3.8, 3.7, 3.9, 4.0] },
      { label: "Dallas–Fort Worth MSA", values: [6.6, 4.7, 3.9, 3.8, 4.0, 4.1] },
      { label: "Texas", values: [7.7, 5.6, 4.1, 3.9, 4.1, 4.3] },
      { label: "United States", values: [8.1, 5.3, 3.6, 3.6, 4.0, 4.3] }
    ],
    years: [2020, 2021, 2022, 2023, 2024, 2025]
  };

  const population = [
    { year: 2020, value: 2110640 }, { year: 2021, value: 2129400 }, { year: 2022, value: 2152800 },
    { year: 2023, value: 2182100 }, { year: 2024, value: 2210600 }, { year: 2025, value: 2237900 }
  ];

  // Living wage — MIT Living Wage Calculator structure; values ILLUSTRATIVE pending source confirmation
  const livingWage = [
    { household: "1 adult", hourly: 21.84 },
    { household: "1 adult, 1 child", hourly: 36.12 },
    { household: "2 adults (1 working), 2 children", hourly: 39.40 },
    { household: "2 adults (both working), 2 children", hourly: 26.05 }
  ];

  const pathways = [
    { id: "nursing", name: "Nursing & Patient Care", cluster: "Health Care & Social Assistance", framework: "TEA Health Science program of study (recommended framework)",
      levels: [
        { level: "Entry", socs: ["31-1131x","31-9092"], titles: ["Home Health & Personal Care Aides","Medical Assistants"] },
        { level: "Mid-level", socs: ["29-2061","29-2034"], titles: ["Licensed Practical and Licensed Vocational Nurses","Radiologic Technologists and Technicians"] },
        { level: "Advanced", socs: ["29-1141","11-9111"], titles: ["Registered Nurses","Medical and Health Services Managers"] }
      ] },
    { id: "it", name: "Information Technology", cluster: "Information Technology", framework: "TEA Information Technology program of study (recommended framework)",
      levels: [
        { level: "Entry", socs: ["15-1232"], titles: ["Computer User Support Specialists"] },
        { level: "Mid-level", socs: ["15-1211","15-1253"], titles: ["Computer Systems Analysts","Software Quality Assurance Analysts and Testers"] },
        { level: "Advanced", socs: ["15-1252","15-1212","11-3021"], titles: ["Software Developers","Information Security Analysts","Computer and Information Systems Managers"] }
      ] },
    { id: "construction", name: "Construction & Skilled Trades", cluster: "Construction & Skilled Trades", framework: "TEA Construction & Architecture / skilled-trades apprenticeship model",
      levels: [
        { level: "Entry", socs: ["47-2051","47-2031"], titles: ["Cement Masons and Concrete Finishers","Carpenters"] },
        { level: "Mid-level", socs: ["47-2111","47-2152"], titles: ["Electricians","Plumbers, Pipefitters, and Steamfitters"] },
        { level: "Advanced", socs: ["47-1011","11-9021"], titles: ["First-Line Supervisors of Construction Trades and Extraction Workers","Construction Managers"] }
      ] },
    { id: "logistics", name: "Transportation & Logistics", cluster: "Transportation & Logistics", framework: "TEA Transportation, Distribution & Logistics program of study",
      levels: [
        { level: "Entry", socs: ["53-7062x"], titles: ["Laborers and Freight, Stock, and Material Movers"] },
        { level: "Mid-level", socs: ["53-3032","53-1047"], titles: ["Heavy and Tractor-Trailer Truck Drivers","First-Line Supervisors of Transportation and Material Moving Workers"] },
        { level: "Advanced", socs: ["13-1081","11-3071"], titles: ["Logisticians","Transportation, Storage, and Distribution Managers"] }
      ] },
    { id: "business", name: "Business & Finance", cluster: "Business & Financial Operations", framework: "TEA Business, Marketing & Finance program of study",
      levels: [
        { level: "Entry", socs: ["43-3031x","43-6011"], titles: ["Bookkeeping, Accounting, and Auditing Clerks","Executive Secretaries and Executive Administrative Assistants"] },
        { level: "Mid-level", socs: ["13-2011","13-1071"], titles: ["Accountants and Auditors","Human Resources Specialists"] },
        { level: "Advanced", socs: ["13-2051","11-3031x","11-1021"], titles: ["Financial and Investment Analysts","Financial Managers","General and Operations Managers"] }
      ] },
    { id: "maintenance", name: "Installation, Maintenance & Repair", cluster: "Installation, Maintenance, & Repair", framework: "TEA Manufacturing / skilled-trades pathway",
      levels: [
        { level: "Entry", socs: ["49-9071"], titles: ["Maintenance and Repair Workers, General"] },
        { level: "Mid-level", socs: ["49-9021","49-9041"], titles: ["Heating, Air Conditioning, and Refrigeration Mechanics and Installers","Industrial Machinery Mechanics"] },
        { level: "Advanced", socs: ["49-1011","11-3013"], titles: ["First-Line Supervisors of Mechanics, Installers, and Repairers","Facilities Managers"] }
      ] },
    { id: "aviation", name: "Aviation & Aerospace", cluster: "Aviation & Aerospace", framework: "TEA Transportation, Distribution & Logistics (Aviation)",
      levels: [
        { level: "Entry", socs: ["51-2011x"], titles: ["Aircraft Structure, Surfaces, Rigging, and Systems Assemblers"] },
        { level: "Mid-level", socs: ["49-3011","53-2031"], titles: ["Aircraft Mechanics and Service Technicians","Flight Attendants"] },
        { level: "Advanced", socs: ["17-2011","53-2011"], titles: ["Aerospace Engineers","Airline Pilots, Copilots, and Flight Engineers"] }
      ] },
    { id: "media", name: "Film, TV & Media", cluster: "Film, TV, & Media", framework: "TEA Arts, Audio/Video Technology & Communications program of study",
      levels: [
        { level: "Entry", socs: ["27-4011"], titles: ["Audio and Video Technicians"] },
        { level: "Mid-level", socs: ["27-4031","27-1024"], titles: ["Camera Operators, Television, Video, and Film","Graphic Designers"] },
        { level: "Advanced", socs: ["27-4032","27-2012"], titles: ["Film and Video Editors","Producers and Directors"] }
      ] }
  ];

  // Illustrative local training providers (ETPL-style). Names are placeholders for the demo.
  const providers = {
    "Health Care & Social Assistance": [["Tarrant County College — Nursing & Allied Health","Fort Worth / Arlington","Associate / Certificate"],["Texas Health careers training partner (sample)","Fort Worth","Certificate"],["Concorde Career College (sample ETPL listing)","Dallas–Fort Worth","Diploma"]],
    "Information Technology": [["Tarrant County College — Information Technology","Fort Worth","Associate / Certificate"],["University of Texas at Arlington — Continuing Education (sample)","Arlington","Certificate"],["Workforce training partner — IT bootcamp (sample)","Fort Worth","Certificate"]],
    "Construction & Skilled Trades": [["Tarrant County College — Construction Technology","Fort Worth","Certificate"],["North Texas electrical apprenticeship (sample JATC)","Fort Worth","Apprenticeship"],["Plumbers & pipefitters apprenticeship (sample)","Fort Worth","Apprenticeship"]],
    "Transportation & Logistics": [["Tarrant County College — Logistics & Supply Chain","Fort Worth","Certificate"],["CDL training provider (sample ETPL listing)","Fort Worth","Certificate"]],
    "Business & Financial Operations": [["Tarrant County College — Business","Fort Worth / Arlington","Associate"],["UT Arlington — Business (sample)","Arlington","Bachelor's"]],
    "Installation, Maintenance, & Repair": [["Tarrant County College — HVAC & Industrial Maintenance","Fort Worth","Certificate"],["Automotive technology program (sample)","Arlington","Certificate"]],
    "Aviation & Aerospace": [["Tarrant County College — Aviation Maintenance","Fort Worth","Certificate"],["Aviation partner program (sample)","Fort Worth","Certificate"]],
    "Film, TV, & Media": [["Tarrant County College — Radio, TV & Film","Fort Worth","Associate"],["Media arts program (sample)","Arlington","Certificate"]]
  };

  window.LMI = { occupations, clusters, industries, cities: CITIES, months, benchmarks, population, livingWage, pathways, providers, hash, rnd };
})();
