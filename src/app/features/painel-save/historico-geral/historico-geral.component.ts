import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ICampanhaFranquia,
  IJogadorFotoCustom,
  ITemporadaGeral,
  StatusElenco,
  SupabaseService,
  ITransacao
} from '../../../core/services/supabase.service';
import { IdolCalculatorService, JogadorStatsFranquia } from '../../../core/services/idol-calculator.service';
import { GeminiService } from '../../../core/services/gemini.service';
import { marked } from 'marked';
import { NBA_HISTORICAL_LOGOS } from '../../../core/constants/nba-historical-logos';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);


export interface CustomLogoHistory {
  ano_inicio: number;
  ano_fim: number;
  url: string;
}

interface IJogadorElencoFotoItem {
  posicao: string;
  nomeBruto: string;
  nomeExibicao: string;
  nomeChave: string;
  ovr: number | null;
}

interface ICampanhaForm {
  [key: string]: any; 
  temporada: string;
  recorde_wl: string;
  rank_conferencia: number | null;
  resultado_playoffs: string;
  pg: string;
  sg: string;
  sf: string;
  pf: string;
  c: string;
  sexto_homem: string;
  draftado: string;
  observacoes: string;
  pg_ovr: number | null;
  sg_ovr: number | null;
  sf_ovr: number | null;
  pf_ovr: number | null;
  c_ovr: number | null;
  sexto_homem_ovr: number | null;
  draftado_ovr: number | null;
  pg_status: StatusElenco;
  sg_status: StatusElenco;
  sf_status: StatusElenco;
  pf_status: StatusElenco;
  c_status: StatusElenco;
  sexto_homem_status: StatusElenco;
  draftado_status: StatusElenco;
  pg_lesao: number | null;
  sg_lesao: number | null;
  sf_lesao: number | null;
  pf_lesao: number | null;
  c_lesao: number | null;
  sexto_homem_lesao: number | null;
  draftado_lesao: number | null;
  pg_lesao_desc: string | null;
  sg_lesao_desc: string | null;
  sf_lesao_desc: string | null;
  pf_lesao_desc: string | null;
  c_lesao_desc: string | null;
  sexto_homem_lesao_desc: string | null;
  draftado_lesao_desc: string | null;
}

interface ITemporadaGeralForm {
  temporada: string;
  campeao_oeste: string;
  campeao_leste: string;
  campeao_nba: string;
  resultado_finais: string;
  mvp: string;
  rookie_of_the_year: string;
  sixth_man: string;
  dpoy: string;
  mip: string;
  mvp_time: string;
  rookie_of_the_year_time: string;
  sixth_man_time: string;
  dpoy_time: string;
  mip_time: string;
  executivo_do_ano?: string;
  executivo_do_ano_time?: string;
  finals_mvp?: string;
  finals_mvp_time?: string;
}

const NBA_PLAYERS: { [key: string]: string } = {
  "zaccharie risacher": "1642277", "alex sarr": "1642278", "reed sheppard": "1642279",
  "stephon castle": "1642280", "ron holland": "1642281", "matas buzelis": "1642282",
  "donovan clingan": "1642270", "rob dillingham": "1642284", "zach edey": "1642285",
  "cody williams": "1642262", "dalton knecht": "1642261", "devin carter": "1642269",
  "bub carrington": "1642267", "kel'el ware": "1642276", "nikola topic": "1642260",
  "jared mccain": "1642272", "kyshawn george": "1642273", "tristan da silva": "1642268",
  "ja'kobe walter": "1642266", "tyler smith": "1642275", "daron holmes ii": "1641747",
  "rj davis": "1642500", "cooper flagg": "1642843",
  "malcolm brogdon": "1627763", "eric gordon": "201569",
  "gui santos": "1630611", "leandro barbosa": "2571", "nene": "2403", "anderson varejao": "2760",
  "tiago splitter": "201168", "raul neto": "203526", "cristiano felicio": "1626245",
  "bruno caboclo": "203998", "didi louzada": "1629683", "marcelinho huertas": "1626273",
  "lebron james": "2544", "stephen curry": "201939", "kevin durant": "201142",
  "nikola jokic": "203999", "giannis antetokounmpo": "203507", "luka doncic": "1629029",
  "jayson tatum": "1628369", "anthony davis": "203076", "kyrie irving": "202681",
  "james harden": "201935", "kawhi leonard": "202695", "joel embiid": "203954",
  "shai gilgeous-alexander": "1628983", "devin booker": "1626164", "jimmy butler": "202710",
  "damian lillard": "203081", "paul george": "202331", "ja morant": "1629630",
  "donovan mitchell": "1628378", "anthony edwards": "1630162", "deaaron fox": "1628368",
  "trae young": "1629027", "jaylen brown": "1627759", "bam adebayo": "1628389",
  "karl-anthony towns": "1626157", "zion williamson": "1629627", "tyrese haliburton": "1630169",
  "jalen brunson": "1628973", "victor wembanyama": "1641705", "rudy gobert": "203497",
  "jamal murray": "1627750", "domantas sabonis": "1627734", "pascal siakam": "1627783",
  "lauri markkanen": "1628374", "kristaps porzingis": "204001", "jrue holiday": "201950",
  "demar derozan": "201942", "bradley beal": "203078", "zach lavine": "203897",
  "julius randle": "203944", "brandon ingram": "1627742", "khris middleton": "203114",
  "cj mccollum": "203468", "dejounte murray": "1627749", "aaron gordon": "203932",
  "myles turner": "1626167", "fred vanvleet": "1627832", "derrick white": "1628401",
  "draymond green": "203110", "klay thompson": "202691",
  "tyrese maxey": "1630178", "paolo banchero": "1631094", "chet holmgren": "1631096",
  "jalen williams": "1631114", "scottie barnes": "1630567", "evan mobley": "1630596",
  "franz wagner": "1630532", "alperen sengun": "1630578", "jalen green": "1630224",
  "lamelo ball": "1630163", "darius garland": "1629636", "tyler herro": "1629639",
  "desmond bane": "1630217", "jaren jackson jr": "1628991", "mikal bridges": "1628969",
  "josh giddey": "1630581", "brandon miller": "1641706", "scoot henderson": "1641707",
  "cade cunningham": "1630595", "jalen suggs": "1630591", "ausar thompson": "1641709",
  "amen thompson": "1641708", "dereck lively ii": "1641726", "rui hachimura": "1629060",
  "austin reaves": "1630559", "d'angelo russell": "1626156", "marcus smart": "203935",
  "jarrett allen": "1628386", "john collins": "1628381", "kyle kuzma": "1628398",
  "og anunoby": "1628384", "dillon brooks": "1628415", "anfernee simons": "1629014",
  "wendell carter jr": "1628976", "donte divincenzo": "1628408", "rj barrett": "1628392",
  "jordan poole": "1629673", "cam johnson": "1629023", "alex caruso": "1630527",
  "luguentz dort": "1629652", "naz reid": "1629675", "max strus": "1629622",
  "gabe vincent": "1629216", "caleb martin": "1628997", "duncan robinson": "1629130",
  "grant williams": "1629684", "pj washington": "1629020", "brook lopez": "201572",
  "tobias harris": "202699", "nikola vucevic": "202696", "buddy hield": "1627741",
  "russell westbrook": "201566", "carmelo anthony": "2546", "chris paul": "101108",
  "derrick rose": "201565", "blake griffin": "201933", "john wall": "202322",
  "lamarcus aldridge": "200746", "marc gasol": "201188", "dwyane wade": "2548",
  "dwight howard": "2730", "chris bosh": "2547", "tony parker": "2225",
  "manu ginobili": "1938", "pau gasol": "2200", "dirk nowitzki": "1717",
  "rajon rondo": "200765", "kevin love": "201567", "andre iguodala": "2738",
  "demarcus cousins": "202326", "joakim noah": "201149", "kyle lowry": "200768",
  "kemba walker": "202689", "isaiah thomas": "202738", "serge ibaka": "201586",
  "zach randolph": "2216", "mike conley": "201144", "deron williams": "101114",
  "joe johnson": "2207", "al horford": "201143", "paul millsap": "200794",
  "deandre jordan": "201599", "goran dragic": "201609", "lou williams": "201150",
  "kobe bryant": "977", "shaquille o'neal": "406", "tim duncan": "1495",
  "allen iverson": "947", "kevin garnett": "708", "paul pierce": "1718",
  "ray allen": "951", "vince carter": "1713", "tracy mcgrady": "1503",
  "steve nash": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/SteveNash2014.jpg/330px-SteveNash2014.jpg",
  "jason kidd": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Jason_Kidd_Nets_coach_cropped.jpg/330px-Jason_Kidd_Nets_coach_cropped.jpg",
  "yao ming": "2397", "amar'e stoudemire": "2405", "amare stoudemire": "2405",
  "chris webber": "185", "grant hill": "255", "penny hardaway": "358", "gilbert arenas": "2240",
  "chauncey billups": "1497", "ben wallace": "1112", "rasheed wallace": "739",
  "stephon marbury": "950", "steve francis": "1883", "jason terry": "1891",
  "jamal crawford": "2037", "jr smith": "2747", "kyle korver": "2594",
  "jj redick": "2594", "richard jefferson": "2210", "michael jordan": "893",
  "magic johnson": "77142", "larry bird": "1449", "hakeem olajuwon": "165",
  "david robinson": "764", "charles barkley": "787", "john stockton": "304",
  "karl malone": "252", "scottie pippen": "937",
  "patrick ewing": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Patrick_Ewing_2021_%28cropped%29.jpg/330px-Patrick_Ewing_2021_%28cropped%29.jpg",
  "clyde drexler": "17", "dominique wilkins": "1122", "reggie miller": "397",
  "alonzo mourning": "297", "dikembe mutombo": "87", "dennis rodman": "23",
  "gary payton": "56", "shawn kemp": "431", "isiah thomas": "78318",
  "kareem abdul-jabbar": "76003", "julius erving": "76681", "moses malone": "77449",
  "tim hardaway": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/20150902_Quest_Multisport_clinic_Tim_Hardaway_%281%29.JPG/330px-20150902_Quest_Multisport_clinic_Tim_Hardaway_%281%29.JPG",
  "mitch richmond": "782",
  "david thompson": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/David_Thompson_NC_State.jpg/330px-David_Thompson_NC_State.jpg",
  "george gervin": "76804", "bill russell": "78049", "wilt chamberlain": "76375",
  "joe dumars": "252", "chris mullin": "904", "vlade divac": "124", "elton brand": "1882",
  "carlos boozer": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Carlos_Boozer.jpg/330px-Carlos_Boozer.jpg",
  "boris diaw": "2564", "drazen petrovic": "77847", "kevin mchale": "1450",
  "sidney moncrief": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Sidney_Moncrief_2015.jpg/330px-Sidney_Moncrief_2015.jpg",
  "ralph sampson": "https://upload.wikimedia.org/wikipedia/commons/6/6b/Ralph_Sampson_at_Family_farm_in_McGaheysville%2C_Virginia_on_May_23%2C_2024_%28cropped%29.jpg",
  "arvydas sabonis": "https://upload.wikimedia.org/wikipedia/commons/3/38/Arvydas_Sabonis.jpg",
  "toni kukoc": "389", "peja stojakovic": "978",
  "andrei kirilenko": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Andrei_Kirilenko_in_2024.jpg/330px-Andrei_Kirilenko_in_2024.jpg",
  "luis scola": "2449",
  "sarunas marciulionis": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Sarunas_Marciulionis_in_Armenia_2.jpg/330px-Sarunas_Marciulionis_in_Armenia_2.jpg",
  "detlef schrempf": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Detlef_Schrempf_at_NBA_All-Star_Center_Court_2016_%2824742228990%29.jpg/330px-Detlef_Schrempf_at_NBA_All-Star_Center_Court_2016_%2824742228990%29.jpg",
  "ricky rubio": "201937",
  "andres nocioni": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Andres_Nocioni_2013.jpg/330px-Andres_Nocioni_2013.jpg",
  "mehmet okur": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Mehmet_Okur_%28cropped%29.jpg/330px-Mehmet_Okur_%28cropped%29.jpg",
  "hedo turkoglu": "2045", "zydrunas ilgauskas": "980", "andre miller": "1889",
  "tristan thompson": "202684",
  "shawn marion": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Shawn_Marion_2013-03-27_%281%29.jpg/330px-Shawn_Marion_2013-03-27_%281%29.jpg",
  "richard hamilton": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Richard_Hamilton_180422-D-SW162-1588_%2827762040388%29_%28cropped%29.jpg/330px-Richard_Hamilton_180422-D-SW162-1588_%2827762040388%29_%28cropped%29.jpg",
  "jason williams": "1715", "kenyon martin": "2030",
  "lamar odom": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Lamar_Odom_2012_Shankbone.JPG/330px-Lamar_Odom_2012_Shankbone.JPG",
  "corey maggette": "2034", "ron artest": "1897",
  "stephen jackson": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/StephenJacksonCrop.jpg/330px-StephenJacksonCrop.jpg",
  "tayshaun prince": "2419", "mike bibby": "1710", "ben gordon": "2732",
  "luol deng": "2736", "udonis haslem": "2617",
  "jermaine o'neal": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Jermaine_O%27Neal_smiling.jpg/330px-Jermaine_O%27Neal_smiling.jpg",
  "michael redd": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/ReddBucks.jpg/330px-ReddBucks.jpg",
  "shane battier": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Shane_Battier_June_2023_%28cropped%29.jpg/330px-Shane_Battier_June_2023_%28cropped%29.jpg",
  "gerald wallace": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/WallaceNets.jpg/330px-WallaceNets.jpg",
  "david west": "2561", "danny granger": "101122",
  "jason richardson": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Jason_Richardson.jpg/330px-Jason_Richardson.jpg",
  "baron davis": "1884", "marcus camby": "948", "steve franchise": "1883",
  "carlos arroyo": "1889",
  "dan majerle": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Dan_Majerle_GCU_%28cropped%29.JPG/330px-Dan_Majerle_GCU_%28cropped%29.JPG",
  "larry johnson": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Larry_Johnson_%28cropped%29.jpg/330px-Larry_Johnson_%28cropped%29.jpg",
  "glen rice": "https://upload.wikimedia.org/wikipedia/commons/1/14/Glen_Rice_2010_%28cropped%29.jpg",
  "horace grant": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Horace_Grant_2014_2.jpg/330px-Horace_Grant_2014_2.jpg",
  "rik smits": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/RikSmits_headshot.jpg/330px-RikSmits_headshot.jpg",
  "mark jackson": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Mark_Jackson_2013_%28cropped%29.jpg/330px-Mark_Jackson_2013_%28cropped%29.jpg",
  "ron harper": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Ron_Harper_2016.jpg/330px-Ron_Harper_2016.jpg",
  "john starks": "https://upload.wikimedia.org/wikipedia/commons/e/e3/John_Starks_in_2013.jpg",
  "steve kerr": "70",
  "muggsy bogues": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Muggsy_Bogues_%28250128-Z-KG453-1009%29_%28cropped%29.jpg/330px-Muggsy_Bogues_%28250128-Z-KG453-1009%29_%28cropped%29.jpg",
  "cliff robinson": "https://upload.wikimedia.org/wikipedia/en/2/22/Cliff_Robinson_Survivor_Cagayan.jpg",
  "terry porter": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Terry_Porter.jpg/330px-Terry_Porter.jpg",
  "sean elliott": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Sean_Elliott_USDHHS_2008_Calendar.jpg/330px-Sean_Elliott_USDHHS_2008_Calendar.jpg",
  "lorenzen wright": "https://upload.wikimedia.org/wikipedia/commons/4/46/Lorenzen_Wright_%28crop%29.jpg",
  "antonio davis": "https://upload.wikimedia.org/wikipedia/commons/b/bb/AD33Cincy2009_%28cropped%29.jpg",
  "jerry stackhouse": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Coach_Jerry_Stackhouse_%28cropped%29.jpg/330px-Coach_Jerry_Stackhouse_%28cropped%29.jpg",
  "bill laimbeer": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Bill_Laimbeer_2_%28cropped%29.jpg/330px-Bill_Laimbeer_2_%28cropped%29.jpg",
  "rick mahorn": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Rick_Mahorn.jpg/330px-Rick_Mahorn.jpg",
  "dennis johnson": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Dennis_Johnson_Lipofsky.jpg/330px-Dennis_Johnson_Lipofsky.jpg",
  "james worthy": "1460",
  "byron scott": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Byron_Scott_%28cropped%29.jpg/330px-Byron_Scott_%28cropped%29.jpg",
  "michael cooper": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Michael_Cooper_%287834581%29_%28cropped%29.jpg/330px-Michael_Cooper_%287834581%29_%28cropped%29.jpg",
  "robert parish": "305", "bernard king": "77264",
  "alex english": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Alex_English.jpg/330px-Alex_English.jpg",
  "kiki vandeweghe": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Kiki_Vandeweghe.jpg/330px-Kiki_Vandeweghe.jpg",
  "danny ainge": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Danny%2C_calm_as_always.jpg/330px-Danny%2C_calm_as_always.jpg",
  "bob mcadoo": "77498",
  "jamaal wilkes": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Jamaal_wilkes_ucla_team.jpg/330px-Jamaal_wilkes_ucla_team.jpg",
  "bill walton": "78450",
  "maurice cheeks": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Maurice_Cheeks.jpg/330px-Maurice_Cheeks.jpg",
  "oscar robertson": "600015", "jerry west": "78497", "elgin baylor": "76127",
  "pete maravich": "77459", "walt frazier": "76750", "willis reed": "77929",
  "john havlicek": "76970", "bob cousy": "76462", "nate archibald": "76054",
  "elvin hayes": "76979", "wes unseld": "78392", "rick barry": "600013",
  "hal greer": "76882", "charles oakley": "891", "anthony mason": "193"
};

const NBA_TEAMS_INFO: { [key: string]: { abrev: string; sec: string; prim?: string; logoUrl?: string } } = {
  "seattle supersonics": { abrev: "sea", sec: "#FFC72C", prim: "#00653A", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/a/a4/Seattle_SuperSonics_logo.svg/400px-Seattle_SuperSonics_logo.svg.png" },
  "supersonics": { abrev: "sea", sec: "#FFC72C", prim: "#00653A", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/a/a4/Seattle_SuperSonics_logo.svg/400px-Seattle_SuperSonics_logo.svg.png" },
  "sonics": { abrev: "sea", sec: "#FFC72C", prim: "#00653A", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/a/a4/Seattle_SuperSonics_logo.svg/400px-Seattle_SuperSonics_logo.svg.png" },
  "new jersey nets": { abrev: "nj", sec: "#A71930", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e4/New_Jersey_Nets_Logo_1997-2012.svg/300px-New_Jersey_Nets_Logo_1997-2012.svg.png" },
  "new jersey": { abrev: "nj", sec: "#A71930", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e4/New_Jersey_Nets_Logo_1997-2012.svg/300px-New_Jersey_Nets_Logo_1997-2012.svg.png" },
  "charlotte bobcats": { abrev: "bob", sec: "#F26F21", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/2/23/Charlotte_Bobcats_logo.svg/400px-Charlotte_Bobcats_logo.svg.png" },
  "bobcats": { abrev: "bob", sec: "#F26F21", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/2/23/Charlotte_Bobcats_logo.svg/400px-Charlotte_Bobcats_logo.svg.png" },
  "vancouver grizzlies": { abrev: "van", sec: "#BC945C", prim: "#00B2A9", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/1/1e/Vancouver_Grizzlies_logo.svg/400px-Vancouver_Grizzlies_logo.svg.png" },
  "vancouver": { abrev: "van", sec: "#BC945C", prim: "#00B2A9", logoUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/1/1e/Vancouver_Grizzlies_logo.svg/400px-Vancouver_Grizzlies_logo.svg.png" },
  "washington bullets": { abrev: "wsh", sec: "#E31837", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Washington_Bullets_logo.svg/400px-Washington_Bullets_logo.svg.png" },
  "bullets": { abrev: "wsh", sec: "#E31837", prim: "#002B5C", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Washington_Bullets_logo.svg/400px-Washington_Bullets_logo.svg.png" },
  "hawks": { abrev: "atl", sec: "#C1D32F", prim: "#E03A3E" },
  "boston celtics": { abrev: "bos", sec: "#BA9653", prim: "#007A33" },
  "celtics": { abrev: "bos", sec: "#BA9653", prim: "#007A33" },
  "brooklyn nets": { abrev: "bkn", sec: "#777777", prim: "#000000" },
  "nets": { abrev: "bkn", sec: "#777777", prim: "#000000" },
  "charlotte hornets": { abrev: "cha", sec: "#00788C", prim: "#1D1160" },
  "hornets": { abrev: "cha", sec: "#00788C", prim: "#1D1160" },
  "bulls": { abrev: "chi", sec: "#000000", prim: "#CE1141" },
  "cavaliers": { abrev: "cle", sec: "#FDBB30", prim: "#860038" },
  "cavs": { abrev: "cle", sec: "#FDBB30", prim: "#860038" },
  "mavericks": { abrev: "dal", sec: "#B8C4CA", prim: "#00538C" },
  "mavs": { abrev: "dal", sec: "#B8C4CA", prim: "#00538C" },
  "nuggets": { abrev: "den", sec: "#FEC524", prim: "#0E2240" },
  "pistons": { abrev: "det", sec: "#1D42BA", prim: "#C8102E" },
  "warriors": { abrev: "gs", sec: "#FFC72C", prim: "#1D428A" },
  "golden state": { abrev: "gs", sec: "#FFC72C", prim: "#1D428A" },
  "rockets": { abrev: "hou", sec: "#000000", prim: "#CE1141" },
  "pacers": { abrev: "ind", sec: "#FDBB30", prim: "#002D62" },
  "clippers": { abrev: "lac", sec: "#1D428A", prim: "#C8102E" },
  "lakers": { abrev: "lal", sec: "#FDB927", prim: "#552583" },
  "memphis grizzlies": { abrev: "mem", sec: "#12173F", prim: "#5D76A9" },
  "grizzlies": { abrev: "mem", sec: "#12173F", prim: "#5D76A9" },
  "heat": { abrev: "mia", sec: "#F9A01B", prim: "#98002E" },
  "bucks": { abrev: "mil", sec: "#EEE1C6", prim: "#00471B" },
  "timberwolves": { abrev: "min", sec: "#236192", prim: "#0C2340" },
  "wolves": { abrev: "min", sec: "#236192", prim: "#0C2340" },
  "pelicans": { abrev: "nop", sec: "#C8102E", prim: "#0C2340" },
  "knicks": { abrev: "ny", sec: "#F58426", prim: "#006BB6" },
  "oklahoma city thunder": { abrev: "okc", sec: "#EF3B24", prim: "#007AC1" },
  "thunder": { abrev: "okc", sec: "#EF3B24", prim: "#007AC1" },
  "magic": { abrev: "orl", sec: "#C4CED4", prim: "#0077C0" },
  "76ers": { abrev: "phi", sec: "#ED174C", prim: "#006BB6" },
  "sixers": { abrev: "phi", sec: "#ED174C", prim: "#006BB6" },
  "suns": { abrev: "phx", sec: "#E56020", prim: "#1D1160" },
  "blazers": { abrev: "por", sec: "#000000", prim: "#E03A3E" },
  "trail blazers": { abrev: "por", sec: "#000000", prim: "#E03A3E" },
  "kings": { abrev: "sac", sec: "#63727A", prim: "#5A2D81" },
  "spurs": { abrev: "sa", sec: "#000000", prim: "#C4CED4" },
  "raptors": { abrev: "tor", sec: "#000000", prim: "#CE1141" },
  "jazz": { abrev: "utah", sec: "#F9A01B", prim: "#002B5C" },
  "wizards": { abrev: "was", sec: "#E31837", prim: "#002B5C" },
  "washington": { abrev: "was", sec: "#E31837", prim: "#002B5C" }
};

@Component({
  selector: 'app-historico-geral',
  standalone: true,
  imports: [CommonModule, FormsModule], 
  templateUrl: './historico-geral.component.html',
  styleUrls: ['./historico-geral.component.scss', './painel-franquia.scss', './painel-global-v3.scss']
})
export class HistoricoGeralComponent implements OnInit {
  // Mobile Menu State
  menuAberto = window.innerWidth > 900;
  
  // Chart.js State
  @ViewChild('dynastyChart') dynastyChartRef!: ElementRef;
  dynastyChartInstance: Chart | null = null;
  
  // Wizard State (Modal Campanha)
  wizardSegmentCampanha: 'resultados' | 'elenco' | 'fotos' = 'resultados';

  toggleMenu() {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenuMobile() {
    if (window.innerWidth <= 900) {
      this.menuAberto = false;
    }
  }

  private cacheCorSec: { [nome: string]: string } = {};

  ligaId: string | null = null;
  temporadas: ITemporadaGeral[] = [];
  carregando = true;

  // Timeline de Trocas
  transacoes: ITransacao[] = [];
  mostrarModalTransacao = false;
  novaTransacao: ITransacao = {
    liga_id: '',
    franquia: '',
    temporada: '',
    tipo: 'TRADE',
    jogador: '',
    detalhes: ''
  };

  public expandido: Record<string, boolean> = {
    campeoes: false,
    mvps: false,
    dpoys: false,
    fmvps: false,
    roys: false,
    sixthMen: false
  };
  temaEscuro = true;
  modoVisualizacaoGeral: 'cards' | 'tabela' = 'cards';
  filtroGeralTexto = '';
  buscaTimeModal = '';
  toasts: Array<{ id: number; mensagem: string; tipo: 'sucesso' | 'erro' | 'info' }> = [];
  private toastSeq = 0;

  public mostrarModalRankings = false;
  
  // --- Trindade da Imersão ---
  trofeusFranquia: any[] = [];
  get trofeusNBA() { return this.trofeusFranquia.filter(t => t.tipo === 'larry-obrien'); }
  get trofeusConf() { return this.trofeusFranquia.filter(t => t.tipo === 'conferencia'); }
  get trofeusMvp() { return this.trofeusFranquia.filter(t => t.tipo === 'mvp'); }
  get trofeusFmvp() { return this.trofeusFranquia.filter(t => t.tipo === 'fmvp'); }
  get trofeusDefesa() { return this.trofeusFranquia.filter(t => t.tipo === 'dpoy'); }
  get trofeusOutros() { return this.trofeusFranquia.filter(t => ['roy', '6man', 'executivo'].includes(t.tipo)); }
  
  categoriasRecordes = [
    { id: 'pontos', titulo: 'Mais Pontos' },
    { id: 'rebotes', titulo: 'Mais Rebotes' },
    { id: 'assistencias', titulo: 'Mais Assistências' },
    { id: 'roubos', titulo: 'Mais Roubos' },
    { id: 'tocos', titulo: 'Mais Tocos' },
    { id: 'bolas3', titulo: 'Mais Bolas de 3' }
  ];
  recordesSalvos: any = {};
  mostrarModalRecorde = false;
  recordeEdicao = { id: '', jogador: '', valor: 0, data: '', adversario: '' };
  
  mostrarModalTV = false;
  tvScript = '';
  tvTemporadaAno = '';
  gerandoTV = false;
  
  // --- Controle do Modal de Times ---
  modoPersonalizado = false;
  campanhasTime: ICampanhaFranquia[] = [];
  modoVisualizacaoTemporadas: 'cards' | 'tabela' = 'cards';
  filtroTemporadaTexto = '';
  carregandoTime = false;
  mostrarFormularioTime = false;
  fotosJogadoresCustom: Record<string, IJogadorFotoCustom> = {};
  uploadFotoModo: 'base64' | 'supabase' = 'base64';
  uploadFotoJogadorAlvo: string | null = null;
  salvandoFotoJogadorChave: string | null = null;
  sincronizandoIdolos = false;

  async forcarSincronizacaoIdolos() {
    if (this.sincronizandoIdolos) return;
    const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
    if (!timeAtivo) return;

    this.sincronizandoIdolos = true;
    this.cdr.detectChanges();
    try {
      await this.sincronizarEAtualizarIdolos(timeAtivo.nome);
      const lendasBrutas = await this.supabaseService.getHallDaFamaDaFranquia(this.ligaId!, timeAtivo.nome);
      this.lendasTime = lendasBrutas.filter((l:any) => l.score !== -1000).map((l:any) => this.enriquecerLendaComEstatisticas(l)).sort((a, b) => (b.score || 0) - (a.score || 0));
    } catch (error) {
      console.error('Erro ao forçar sincronização de ídolos:', error);
      alert('Não foi possível sincronizar os ídolos neste momento.');
    } finally {
      this.sincronizandoIdolos = false;
      this.cdr.detectChanges();
    }
  }

  @ViewChild('fotoElencoInput') fotoElencoInput?: ElementRef<HTMLInputElement>;
  
  readonly statusElencoOptions: { value: StatusElenco; label: string; short: string }[] = [
    { value: 'principal', label: 'Principal', short: 'P' },
    { value: 'secundario', label: 'Secundário', short: 'S' },
    { value: 'terciario', label: 'Terciário', short: 'T' },
    { value: 'nenhum', label: 'Nenhum / Sem Status', short: '—' }
  ];
  
  readonly camposPremiacao = [
    { key: 'mvp', label: 'MVP' },
    { key: 'rookie_of_the_year', label: 'ROY (Rookie)' },
    { key: 'sixth_man', label: '6th Man' },
    { key: 'dpoy', label: 'DPOY' },
    { key: 'mip', label: 'MIP' }
  ];
  
  readonly camposHierarquiaElenco: { key: string; label: string; statusKey: string; ovrKey: string; lesaoKey: string; lesaoDescKey: string }[] = [
    { key: 'pg', label: 'PG', statusKey: 'pg_status', ovrKey: 'pg_ovr', lesaoKey: 'pg_lesao', lesaoDescKey: 'pg_lesao_desc' },
    { key: 'sg', label: 'SG', statusKey: 'sg_status', ovrKey: 'sg_ovr', lesaoKey: 'sg_lesao', lesaoDescKey: 'sg_lesao_desc' },
    { key: 'sf', label: 'SF', statusKey: 'sf_status', ovrKey: 'sf_ovr', lesaoKey: 'sf_lesao', lesaoDescKey: 'sf_lesao_desc' },
    { key: 'pf', label: 'PF', statusKey: 'pf_status', ovrKey: 'pf_ovr', lesaoKey: 'pf_lesao', lesaoDescKey: 'pf_lesao_desc' },
    { key: 'c', label: 'C', statusKey: 'c_status', ovrKey: 'c_ovr', lesaoKey: 'c_lesao', lesaoDescKey: 'c_lesao_desc' },
    { key: 'sexto_homem', label: '6º Homem', statusKey: 'sexto_homem_status', ovrKey: 'sexto_homem_ovr', lesaoKey: 'sexto_homem_lesao', lesaoDescKey: 'sexto_homem_lesao_desc' },
    { key: 'draftado', label: 'Draftado', statusKey: 'draftado_status', ovrKey: 'draftado_ovr', lesaoKey: 'draftado_lesao', lesaoDescKey: 'draftado_lesao_desc' }
  ];
  
  // --- Hall da Fama ---
  lendasTime: any[] = [];
  mostrarFormularioLenda = false;
  salvandoLenda = false;
  
  // Controle do Modal de Edição de Ídolo
  idoloSelecionado: any = null;
  salvandoIdoloEditado = false;
  
  get camisasAposentadas() {
    return this.lendasTime.filter(l => l.numero_camisa && l.numero_camisa.trim() !== '');
  }

  // --- Controle da Campanha ---
  salvandoCampanha = false;
  novaCampanha: ICampanhaForm = this.getCampanhaInicial();

  timesPreDefinidos = [
    { nome: 'Atlanta Hawks', corHex: '#E03A3E' }, { nome: 'Boston Celtics', corHex: '#007A33' },
    { nome: 'Brooklyn Nets', corHex: '#000000' }, { nome: 'Charlotte Hornets', corHex: '#1D1160' },
    { nome: 'Chicago Bulls', corHex: '#CE1141' }, { nome: 'Cleveland Cavaliers', corHex: '#860038' },
    { nome: 'Dallas Mavericks', corHex: '#00538C' }, { nome: 'Denver Nuggets', corHex: '#0E2240' },
    { nome: 'Detroit Pistons', corHex: '#C8102E' }, { nome: 'Golden State Warriors', corHex: '#1D428A' },
    { nome: 'Houston Rockets', corHex: '#CE1141' }, { nome: 'Indiana Pacers', corHex: '#FDBB30' },
    { nome: 'LA Clippers', corHex: '#C8102E' }, { nome: 'Los Angeles Lakers', corHex: '#552583' },
    { nome: 'Memphis Grizzlies', corHex: '#5D76A9' }, { nome: 'Miami Heat', corHex: '#98002E' },
    { nome: 'Milwaukee Bucks', corHex: '#00471B' }, { nome: 'Minnesota Timberwolves', corHex: '#0C2340' },
    { nome: 'New Orleans Pelicans', corHex: '#0C2340' }, { nome: 'New York Knicks', corHex: '#F58426' },
    { nome: 'Oklahoma City Thunder', corHex: '#007AC1' }, { nome: 'Orlando Magic', corHex: '#0077C0' },
    { nome: 'Philadelphia 76ers', corHex: '#006BB6' }, { nome: 'Phoenix Suns', corHex: '#1D1160' },
    { nome: 'Portland Trail Blazers', corHex: '#E03A3E' }, { nome: 'Sacramento Kings', corHex: '#5A2D81' },
    { nome: 'San Antonio Spurs', corHex: '#C4CED4' }, { nome: 'Toronto Raptors', corHex: '#CE1141' },
    { nome: 'Utah Jazz', corHex: '#002B5C' }, { nome: 'Washington Wizards', corHex: '#002B5C' }
  ];

  abaAtiva = 'geral';
  abaFranquiaAtiva: 'temporadas' | 'idolos' | 'trofeus' | 'recordes' = 'temporadas';
  mostrarFormularioEdicao = false;
  franquias: any[] = [];
  
// ── Configurações da Liga ──────────────────────────────────
mostrarModalConfiguracoes = false;
franquiaEditandoId: string | null = null;
  franquiaEditandoForm: {
    nome: string;
    corHex: string;
    corSecundaria: string;
    logo_url: string | null;
    historico_logos: CustomLogoHistory[];
    rival_id?: string | null;
  } = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null, historico_logos: [], rival_id: null };
salvandoEdicaoFranquia = false;

  // AQUI FICAVAM AS VARIÁVEIS DUPLICADAS, AGORA ESTÃO LIMPAS:
  mostrarModalFranquia = false;
  novaFranquia = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null as string | null };
  salvandoFranquia = false;

  mostrarFormulario = false;
  novaTemporada: ITemporadaGeralForm = this.getTemporadaInicial();
  salvando = false;

  editandoIdGeral: string | null = null;
  editandoIdTime: string | null = null;
  
  isLesionado: { [key: string]: boolean } = {};
  descLesao: { [key: string]: string } = {};

  topMVPs: any[] = [];
  topDPOYs: any[] = [];

  get timesAutocomplete(): string[] {
    const nomes = new Set<string>();
    this.timesPreDefinidos.forEach(t => nomes.add(t.nome));
    this.franquias.forEach(f => nomes.add(f.nome));
    if (this.temporadas) {
      this.temporadas.forEach(t => {
        if (t.campeao_nba) nomes.add(t.campeao_nba);
        if (t.campeao_oeste) nomes.add(t.campeao_oeste);
        if (t.campeao_leste) nomes.add(t.campeao_leste);
        if (t.mvp_time) nomes.add(t.mvp_time);
        if (t.dpoy_time) nomes.add(t.dpoy_time);
        // @ts-ignore - Some records might map fields differently, but sticking to what's defined in the interface
        if ((t as any).rookie_of_the_year_time) nomes.add((t as any).rookie_of_the_year_time);
        // @ts-ignore
        if ((t as any).sixth_man_time) nomes.add((t as any).sixth_man_time);
      });
    }
    return Array.from(nomes).filter(n => n && n !== '-' && n !== '—').sort();
  }
  topCampeoes: any[] = [];
  
  // -- LÓGICA DO NOVO MODAL DE FINAIS --
  selecionarCampeao(time: string | null | undefined) {
    if (time) {
      this.novaTemporada.campeao_nba = time;
    }
  }

  onFinalistaChange(lado: 'oeste' | 'leste', novoValor: string, estavaCoroado: boolean) {
    if (lado === 'oeste') {
      this.novaTemporada.campeao_oeste = novoValor;
    } else {
      this.novaTemporada.campeao_leste = novoValor;
    }

    if (estavaCoroado) {
      this.novaTemporada.campeao_nba = novoValor || '';
    } else {
      this.inferirCampeaoPeloPlacar();
    }
  }

  private inferirCampeaoPeloPlacar() {
    const sO = this.scoreOeste;
    const sL = this.scoreLeste;
    if (sO === 4 && (sL === null || sL < 4) && this.novaTemporada.campeao_oeste) {
      this.novaTemporada.campeao_nba = this.novaTemporada.campeao_oeste;
    } else if (sL === 4 && (sO === null || sO < 4) && this.novaTemporada.campeao_leste) {
      this.novaTemporada.campeao_nba = this.novaTemporada.campeao_leste;
    }
  }

  get scoreOeste(): number | null {
    if (!this.novaTemporada.resultado_finais) return null;
    const parts = this.novaTemporada.resultado_finais.split('-');
    const val = parseInt(parts[0]?.trim(), 10);
    return isNaN(val) ? null : val;
  }

  set scoreOeste(val: number | null) {
    const s2 = this.scoreLeste !== null ? this.scoreLeste : '';
    const s1 = val !== null ? val : '';
    this.novaTemporada.resultado_finais = (s1 === '' && s2 === '') ? '' : `${s1}-${s2}`;
    this.inferirCampeaoPeloPlacar();
  }

  get scoreLeste(): number | null {
    if (!this.novaTemporada.resultado_finais) return null;
    const parts = this.novaTemporada.resultado_finais.split('-');
    const val = parseInt(parts[1]?.trim(), 10);
    return isNaN(val) ? null : val;
  }

  set scoreLeste(val: number | null) {
    const s1 = this.scoreOeste !== null ? this.scoreOeste : '';
    const s2 = val !== null ? val : '';
    this.novaTemporada.resultado_finais = (s1 === '' && s2 === '') ? '' : `${s1}-${s2}`;
    this.inferirCampeaoPeloPlacar();
  }
  // ------------------------------------

  lembrancas: any[] = [];
  mostrarFormularioLembranca = false;
  salvandoLembranca = false;
  editandoIdLembranca: string | null = null;
  novaLembranca: any = { data_evento: '', titulo: '', descricao: '', imagem_url: '' };

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: KeyboardEvent) {
    this.mostrarModalRecorde = false;
    this.fecharTV();
    this.fecharGraficoEvolucao();
    this.fecharModalTrofeu();
    this.fecharTrofeuVitrine();
    this.fecharModalTransacao();
    this.fecharModalManchete();
    this.mostrarFormularioEdicao = false;
    this.mostrarFormularioLembranca = false;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private supabaseService: SupabaseService,
    private idolCalculator: IdolCalculatorService,
    private cdr: ChangeDetectorRef,
    public geminiService: GeminiService
  ) {}

  private getCampanhaInicial(): ICampanhaForm {
    return {
      temporada: '', recorde_wl: '', rank_conferencia: null, resultado_playoffs: '',
      pg: '', sg: '', sf: '', pf: '', c: '', sexto_homem: '', draftado: '', observacoes: '',
      pg_ovr: null, sg_ovr: null, sf_ovr: null, pf_ovr: null, c_ovr: null,
      sexto_homem_ovr: null, draftado_ovr: null,
      pg_status: 'principal',
      sg_status: 'principal',
      sf_status: 'principal',
      pf_status: 'principal',
      c_status: 'principal',
      sexto_homem_status: 'secundario',
      draftado_status: 'terciario',
      pg_lesao: null, sg_lesao: null, sf_lesao: null, pf_lesao: null, c_lesao: null,
      sexto_homem_lesao: null, draftado_lesao: null,
      pg_lesao_desc: null, sg_lesao_desc: null, sf_lesao_desc: null, pf_lesao_desc: null, c_lesao_desc: null,
      sexto_homem_lesao_desc: null, draftado_lesao_desc: null
    };
  }

  private normalizarStatusElenco(status?: string | null): StatusElenco {
    if (status === 'principal' || status === 'secundario' || status === 'terciario' || status === 'nenhum') {
      return status;
    }
    return 'terciario';
  }

  private normalizarCampanhaCarregada(camp: ICampanhaFranquia): ICampanhaFranquia {
    const migrado = this.migrarOvrLegadoDoNome(camp);
    return {
      ...camp,
      ...migrado,
      pg: migrado.pg ?? (camp.pg ? SupabaseService.limparNomeJogador(camp.pg) : camp.pg),
      sg: migrado.sg ?? (camp.sg ? SupabaseService.limparNomeJogador(camp.sg) : camp.sg),
      sf: migrado.sf ?? (camp.sf ? SupabaseService.limparNomeJogador(camp.sf) : camp.sf),
      pf: migrado.pf ?? (camp.pf ? SupabaseService.limparNomeJogador(camp.pf) : camp.pf),
      c: migrado.c ?? (camp.c ? SupabaseService.limparNomeJogador(camp.c) : camp.c),
      sexto_homem: migrado.sexto_homem ?? (camp.sexto_homem ? SupabaseService.limparNomeJogador(camp.sexto_homem) : camp.sexto_homem),
      draftado: migrado.draftado ?? (camp.draftado ? SupabaseService.limparNomeJogador(camp.draftado) : camp.draftado),
      pg_ovr: camp.pg_ovr ?? migrado.pg_ovr ?? null,
      sg_ovr: camp.sg_ovr ?? migrado.sg_ovr ?? null,
      sf_ovr: camp.sf_ovr ?? migrado.sf_ovr ?? null,
      pf_ovr: camp.pf_ovr ?? migrado.pf_ovr ?? null,
      c_ovr: camp.c_ovr ?? migrado.c_ovr ?? null,
      sexto_homem_ovr: camp.sexto_homem_ovr ?? migrado.sexto_homem_ovr ?? null,
      draftado_ovr: camp.draftado_ovr ?? migrado.draftado_ovr ?? null,
      pg_lesao: camp.pg_lesao ?? null,
      sg_lesao: camp.sg_lesao ?? null,
      sf_lesao: camp.sf_lesao ?? null,
      pf_lesao: camp.pf_lesao ?? null,
      c_lesao: camp.c_lesao ?? null,
      sexto_homem_lesao: camp.sexto_homem_lesao ?? null,
      draftado_lesao: camp.draftado_lesao ?? null,
      pg_lesao_desc: camp.pg_lesao_desc ?? null,
      sg_lesao_desc: camp.sg_lesao_desc ?? null,
      sf_lesao_desc: camp.sf_lesao_desc ?? null,
      pf_lesao_desc: camp.pf_lesao_desc ?? null,
      c_lesao_desc: camp.c_lesao_desc ?? null,
      sexto_homem_lesao_desc: camp.sexto_homem_lesao_desc ?? null,
      draftado_lesao_desc: camp.draftado_lesao_desc ?? null,
      pg_status: this.normalizarStatusElenco(camp.pg_status),
      sg_status: this.normalizarStatusElenco(camp.sg_status),
      sf_status: this.normalizarStatusElenco(camp.sf_status),
      pf_status: this.normalizarStatusElenco(camp.pf_status),
      c_status: this.normalizarStatusElenco(camp.c_status),
      sexto_homem_status: this.normalizarStatusElenco(camp.sexto_homem_status || 'secundario'),
      draftado_status: this.normalizarStatusElenco(camp.draftado_status || 'terciario')
    };
  }

  private migrarOvrLegadoDoNome(camp: ICampanhaFranquia): Partial<ICampanhaForm> {
    const patch: Partial<ICampanhaForm> = {};
    const slots = ['pg', 'sg', 'sf', 'pf', 'c', 'sexto_homem', 'draftado'] as const;

    for (const slot of slots) {
      const nomeBruto = camp[slot];
      if (!nomeBruto) continue;
      const ovrKey = `${slot}_ovr` as keyof ICampanhaForm;
      if (camp[ovrKey as keyof ICampanhaFranquia] != null) continue;

      const match = nomeBruto.match(/^\s*(?:ovr\s*)?(\d{1,2})\s*[-–—:/]+\s*/i);
      if (match) {
        (patch as Record<string, unknown>)[ovrKey] = parseInt(match[1], 10);
        (patch as Record<string, unknown>)[slot] = SupabaseService.limparNomeJogador(nomeBruto);
      }
    }
    return patch;
  }

  private sanitizarOvr(ovr: number | null | undefined): number | null {
    if (ovr == null || ovr === undefined || Number.isNaN(ovr)) return null;
    const valor = Math.round(ovr);
    if (valor < 40 || valor > 99) return null;
    return valor;
  }

  getNomeJogadorExibicao(nome: string | null | undefined, ovr: number | null | undefined): string {
    const nomeLimpo = SupabaseService.limparNomeJogador(nome);
    if (!nomeLimpo) return '';
    const ovrValido = this.sanitizarOvr(ovr);
    return ovrValido ? `${ovrValido} · ${nomeLimpo}` : nomeLimpo;
  }

  private montarDadosCampanhaParaSalvar(franquia: string): ICampanhaFranquia {
    return {
      liga_id: this.ligaId!,
      franquia,
      temporada: this.novaCampanha.temporada,
      recorde_wl: this.novaCampanha.recorde_wl || null,
      rank_conferencia: this.novaCampanha.rank_conferencia,
      resultado_playoffs: this.novaCampanha.resultado_playoffs || null,
      pg: SupabaseService.limparNomeJogador(this.novaCampanha.pg) || null,
      sg: SupabaseService.limparNomeJogador(this.novaCampanha.sg) || null,
      sf: SupabaseService.limparNomeJogador(this.novaCampanha.sf) || null,
      pf: SupabaseService.limparNomeJogador(this.novaCampanha.pf) || null,
      c: SupabaseService.limparNomeJogador(this.novaCampanha.c) || null,
      sexto_homem: SupabaseService.limparNomeJogador(this.novaCampanha.sexto_homem) || null,
      draftado: SupabaseService.limparNomeJogador(this.novaCampanha.draftado) || null,
      observacoes: this.novaCampanha.observacoes || null,
      pg_ovr: this.sanitizarOvr(this.novaCampanha.pg_ovr),
      sg_ovr: this.sanitizarOvr(this.novaCampanha.sg_ovr),
      sf_ovr: this.sanitizarOvr(this.novaCampanha.sf_ovr),
      pf_ovr: this.sanitizarOvr(this.novaCampanha.pf_ovr),
      c_ovr: this.sanitizarOvr(this.novaCampanha.c_ovr),
      sexto_homem_ovr: this.sanitizarOvr(this.novaCampanha.sexto_homem_ovr),
      draftado_ovr: this.sanitizarOvr(this.novaCampanha.draftado_ovr),
      pg_status: this.novaCampanha.pg_status,
      sg_status: this.novaCampanha.sg_status,
      sf_status: this.novaCampanha.sf_status,
      pf_status: this.novaCampanha.pf_status,
      c_status: this.novaCampanha.c_status,
      sexto_homem_status: this.novaCampanha.sexto_homem_status,
      draftado_status: this.novaCampanha.draftado_status,
      pg_lesao: this.novaCampanha.pg_lesao,
      sg_lesao: this.novaCampanha.sg_lesao,
      sf_lesao: this.novaCampanha.sf_lesao,
      pf_lesao: this.novaCampanha.pf_lesao,
      c_lesao: this.novaCampanha.c_lesao,
      sexto_homem_lesao: this.novaCampanha.sexto_homem_lesao,
      draftado_lesao: this.novaCampanha.draftado_lesao,
      pg_lesao_desc: this.novaCampanha.pg_lesao_desc,
      sg_lesao_desc: this.novaCampanha.sg_lesao_desc,
      sf_lesao_desc: this.novaCampanha.sf_lesao_desc,
      pf_lesao_desc: this.novaCampanha.pf_lesao_desc,
      c_lesao_desc: this.novaCampanha.c_lesao_desc,
      sexto_homem_lesao_desc: this.novaCampanha.sexto_homem_lesao_desc,
      draftado_lesao_desc: this.novaCampanha.draftado_lesao_desc
    };
  }

  private getTemporadaInicial(): ITemporadaGeralForm {
    return {
      temporada: '', campeao_oeste: '', campeao_leste: '', campeao_nba: '', resultado_finais: '',
      mvp: '', rookie_of_the_year: '', sixth_man: '', dpoy: '', mip: '',
      mvp_time: '', rookie_of_the_year_time: '', sixth_man_time: '', dpoy_time: '', mip_time: '',
      executivo_do_ano: '', executivo_do_ano_time: '', finals_mvp: '', finals_mvp_time: ''
    };
  }

  async ngOnInit() {
    this.ligaId = this.route.snapshot.paramMap.get('id');
    
    if (!this.ligaId) {
      this.router.navigate(['/']);
      return;
    }

    const temaSalvo = localStorage.getItem('tema');
    if (temaSalvo === 'light') {
      this.temaEscuro = false;
      document.documentElement.setAttribute('data-theme', 'light');
    }
    
    // Recupera a chave do Gemini caso exista
    this.geminiApiKey = this.geminiService.getApiKey() || '';

    await this.carregarHistorico();
    await this.carregarFranquias();
    await this.carregarFotosJogadoresCustom();
  }


  isMinhaFranquiaCampeao(campeaoNba: string | null): boolean {
    if (!campeaoNba || !this.franquias) return false;
    const nomeLimpo = campeaoNba.trim().toLowerCase();
    return this.franquias.some(f => f.nome.toLowerCase().includes(nomeLimpo) || nomeLimpo.includes(f.nome.toLowerCase()));
  }

  isMeuTime(nomeTime: string | null | undefined): boolean {
    if (!nomeTime || !this.franquias) return false;
    const nomeLimpo = nomeTime.trim().toLowerCase();
    return this.franquias.some(f => f.nome.toLowerCase().includes(nomeLimpo) || nomeLimpo.includes(f.nome.toLowerCase()));
  }

  getCorMeuTime(nomeTime: string | null | undefined): string | null {
    if (!nomeTime || !this.franquias) return null;
    const nomeLimpo = nomeTime.trim().toLowerCase();
    const franquia = this.franquias.find(f => f.nome.toLowerCase().includes(nomeLimpo) || nomeLimpo.includes(f.nome.toLowerCase()));
    return franquia ? franquia.cor_hex : null;
  }

  getCorAtualFranquia(): string {
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    return franquia?.cor_hex || '#FDB927';
  }

  async carregarHistorico() {
    this.carregando = true;
    try {
      if (this.ligaId) {
        this.temporadas = await this.supabaseService.getHistoriaGeralPorLiga(this.ligaId);
        this.calcularTop3(); 
      }
    } catch (error) {
      console.error('Erro ao carregar história geral:', error);
      this.temporadas = [];
      alert('Não foi possível carregar a História Geral agora.');
    }
    this.carregando = false;
    this.cdr.detectChanges();
  }

  async adicionarTemporada() {
    if (!this.novaTemporada.temporada) return alert('O ano da temporada é obrigatório!');
    if (!this.ligaId) return alert('Liga inválida para salvar a temporada.');
    this.inferirCampeaoPeloPlacar();
    this.salvando = true;
    try {
      const dadosParaSalvar: ITemporadaGeral = {
        liga_id: this.ligaId,
        temporada: this.novaTemporada.temporada,
        campeao_oeste: this.novaTemporada.campeao_oeste || null,
        campeao_leste: this.novaTemporada.campeao_leste || null,
        campeao_nba: this.novaTemporada.campeao_nba || null,
        resultado_finais: this.novaTemporada.resultado_finais || null,
        mvp: this.novaTemporada.mvp || null,
        rookie_of_the_year: this.novaTemporada.rookie_of_the_year || null,
        sixth_man: this.novaTemporada.sixth_man || null,
        dpoy: this.novaTemporada.dpoy || null,
        mip: this.novaTemporada.mip || null,
        mvp_time: this.novaTemporada.mvp_time || null,
        rookie_of_the_year_time: this.novaTemporada.rookie_of_the_year_time || null,
        sixth_man_time: this.novaTemporada.sixth_man_time || null,
        dpoy_time: this.novaTemporada.dpoy_time || null,
        mip_time: this.novaTemporada.mip_time || null,
        executivo_do_ano: this.novaTemporada.executivo_do_ano || null,
        executivo_do_ano_time: this.novaTemporada.executivo_do_ano_time || null,
        finals_mvp: this.novaTemporada.finals_mvp || null,
        finals_mvp_time: this.novaTemporada.finals_mvp_time || null
      };

      if (this.editandoIdGeral) {
        await this.supabaseService.atualizarTemporadaGeral(this.editandoIdGeral, dadosParaSalvar);
      } else {
        await this.supabaseService.salvarTemporadaGeral(dadosParaSalvar);
      }
      this.cancelarEdicaoGeral(); 
      await this.carregarHistorico();
    } catch (error) {
      console.error('Erro ao salvar no banco:', error);
      alert('Erro ao salvar no banco.');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  sincronizarScroll(event: Event, elementoAlvo: HTMLElement | null | undefined) {
    if (!elementoAlvo) return;
    const origem = event.target as HTMLElement;
    if (origem) {
      elementoAlvo.scrollLeft = origem.scrollLeft;
    }
  }

  voltarParaOLobby() {
    this.router.navigate(['/']);
  }

  async carregarFranquias() {
    try {
      if (this.ligaId) {
        this.franquias = await this.supabaseService.getFranquiasPorLiga(this.ligaId);
      }
    } catch (error) {
      console.error('Erro ao carregar franquias:', error);
      this.franquias = [];
      alert('Não foi possível carregar as franquias agora.');
    }
    this.cdr.detectChanges();
    this.atualizarIndicador();
  }

  indicatorTop = 0;
  indicatorHeight = 0;

  atualizarIndicador() {
    setTimeout(() => {
      // Forçamos a busca dentro do .sidebar-nav para garantir que não pegamos de outro menu
      const el = document.querySelector(`.sidebar-nav .sidebar-item.active`) as HTMLElement;
      if (el) {
        this.indicatorTop = el.offsetTop;
        this.indicatorHeight = el.offsetHeight;
        this.cdr.detectChanges();
      }
    }, 50);
  }

  async trocarAba(abaId: string | undefined) {
    if (!abaId) return;
    this.abaAtiva = abaId;
    this.abaFranquiaAtiva = 'temporadas'; // Reseta aba interna
    this.atualizarIndicador();
    if (abaId === 'lembrancas') {
      await this.carregarLembrancas();
    } else if (abaId === 'rankings') {
      this.calcularTop3();
      this.cdr.detectChanges();
    } else if (abaId !== 'geral') {
      this.carregandoTime = true;
      const timeAtivo = this.franquias.find(f => f.id === abaId);
      
      if (timeAtivo) {
        try {
          const campanhasBrutas = await this.supabaseService.getCampanhasDaFranquia(this.ligaId!, timeAtivo.nome);
          this.campanhasTime = campanhasBrutas.map(camp => this.normalizarCampanhaCarregada(camp));
          
          // Sincroniza e atualiza os ídolos de forma totalmente automática
          await this.sincronizarEAtualizarIdolos(timeAtivo.nome);
          
          const lendasBrutas = await this.supabaseService.getHallDaFamaDaFranquia(this.ligaId!, timeAtivo.nome);
          this.lendasTime = lendasBrutas.filter((l:any) => l.score !== -1000).map((l:any) => this.enriquecerLendaComEstatisticas(l)).sort((a, b) => (b.score || 0) - (a.score || 0));
          
          await this.carregarTrindadeDaImersao(timeAtivo.nome);
          await this.carregarTransacoes(timeAtivo.nome);
        } catch (error) {
          console.error('Erro ao carregar dados da franquia:', error);
          this.campanhasTime = [];
          this.lendasTime = [];
          this.transacoes = [];
          alert('Não foi possível carregar os dados da franquia.');
        }
      }
      this.carregandoTime = false;
      this.cdr.detectChanges();
      
      // Renderiza o gráfico após a aba e campanhas carregarem
      setTimeout(() => this.renderDynastyChart(), 100);
    }
  }

  async carregarTrindadeDaImersao(nomeFranquia: string) {
    if (!this.ligaId) return;
    
    // 1. Vitrine de Troféus (busca na tabela historia_geral todos os prêmios dados à nossa franquia)
    try {
      this.trofeusFranquia = [];
      const history = this.temporadas; // já carregado globalmente
      
      const checkTeam = (teamStr: string | null | undefined) => teamStr && teamStr.toLowerCase().includes(nomeFranquia.toLowerCase());
      
      for (const t of history) {
        if (checkTeam(t.campeao_nba)) {
          this.trofeusFranquia.push({ tipo: 'larry-obrien', jogador: 'Equipe', ano: t.temporada, icon: 'assets/trofeu.png' });
        }
        if (checkTeam(t.campeao_oeste)) {
          this.trofeusFranquia.push({ tipo: 'conferencia', jogador: 'Campeão Oeste', ano: t.temporada, icon: 'assets/trofeu_conferencia.png' });
        }
        if (checkTeam(t.campeao_leste)) {
          this.trofeusFranquia.push({ tipo: 'conferencia', jogador: 'Campeão Leste', ano: t.temporada, icon: 'assets/trofeu_conferencia.png' });
        }
        if (checkTeam(t.mvp_time) && t.mvp) {
          this.trofeusFranquia.push({ tipo: 'mvp', jogador: t.mvp, ano: t.temporada, icon: 'assets/mvptrofeu.png' });
        }
        if (checkTeam(t.finals_mvp_time) && t.finals_mvp) {
          this.trofeusFranquia.push({ tipo: 'fmvp', jogador: t.finals_mvp, ano: t.temporada, icon: 'assets/mvptrofeu.png' });
        }
        if (checkTeam(t.dpoy_time) && t.dpoy) {
          this.trofeusFranquia.push({ tipo: 'dpoy', jogador: t.dpoy, ano: t.temporada, icon: 'assets/dpoy.png' });
        }
        if (checkTeam(t.rookie_of_the_year_time) && t.rookie_of_the_year) {
          this.trofeusFranquia.push({ tipo: 'roy', jogador: t.rookie_of_the_year, ano: t.temporada, icon: 'assets/roy.png' });
        }
        if (checkTeam(t.sixth_man_time) && t.sixth_man) {
          this.trofeusFranquia.push({ tipo: '6man', jogador: t.sixth_man, ano: t.temporada, icon: 'assets/6man.png' });
        }
        if (checkTeam(t.executivo_do_ano_time) && t.executivo_do_ano) {
          this.trofeusFranquia.push({ tipo: 'executivo', jogador: t.executivo_do_ano, ano: t.temporada, icon: 'assets/executivo.png' });
        }
      }
    } catch (e) {
      console.error('Erro ao montar Vitrine:', e);
    }

    // 2. Livro de Recordes (busca em lembrancas_liga)
    try {
      this.recordesSalvos = {};
      const { data, error } = await this.supabaseService.supabase
        .from('lembrancas_liga')
        .select('*')
        .eq('liga_id', this.ligaId)
        .like('descricao', '%"_isSingleGameRecord":true%');
      
      if (!error && data) {
        data.forEach(rec => {
          try {
            const j = JSON.parse(rec.descricao);
            if (j._team && j._team.toLowerCase() === nomeFranquia.toLowerCase()) {
              this.recordesSalvos[j.categoria] = { ...j, dbId: rec.id };
            }
          } catch(e){}
        });
      }
    } catch (e) {
      console.error('Erro ao carregar recordes:', e);
    }
  }

  renderDynastyChart() {
    if (this.dynastyChartInstance) {
      this.dynastyChartInstance.destroy();
      this.dynastyChartInstance = null;
    }

    if (!this.dynastyChartRef || !this.dynastyChartRef.nativeElement) return;
    
    // Sort campaigns chronologically for the chart
    const campanhasOrdenadas = [...this.campanhasTime].sort((a, b) => {
      return a.temporada.localeCompare(b.temporada);
    });

    if (campanhasOrdenadas.length === 0) return;

    const labels = campanhasOrdenadas.map(c => c.temporada);
    const winsData = campanhasOrdenadas.map(c => {
      if (!c.recorde_wl) return 0;
      const parts = c.recorde_wl.split('-');
      return parts.length > 0 ? parseInt(parts[0], 10) || 0 : 0;
    });
    const seedData = campanhasOrdenadas.map(c => c.rank_conferencia || null);

    const backgroundColors = campanhasOrdenadas.map(c => 
      c.resultado_playoffs?.toLowerCase().includes('campeão') ? '#FFD700' : 'rgba(255, 255, 255, 0.2)'
    );
    const borderColors = campanhasOrdenadas.map(c => 
      c.resultado_playoffs?.toLowerCase().includes('campeão') ? '#FFD700' : 'rgba(255, 255, 255, 0.8)'
    );

    const pointRadius = campanhasOrdenadas.map(c => 
      c.resultado_playoffs?.toLowerCase().includes('campeão') ? 6 : 4
    );

    const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
    const corTime = timeAtivo?.cor_hex || '#552583';
    
    // Buscar a cor secundária (se existir) na const NBA_TEAMS_INFO
    let corSecundaria = 'rgba(255, 255, 255, 0.4)';
    if (timeAtivo && timeAtivo.nome) {
      const nomeLower = timeAtivo.nome.toLowerCase();
      // tenta achar se alguma chave do NBA_TEAMS_INFO está no nome
      const chaveEncontrada = Object.keys(NBA_TEAMS_INFO).find(k => nomeLower.includes(k));
      if (chaveEncontrada && NBA_TEAMS_INFO[chaveEncontrada].sec) {
        corSecundaria = NBA_TEAMS_INFO[chaveEncontrada].sec;
      }
    }

    const ctx = this.dynastyChartRef.nativeElement.getContext('2d');
    const isLight = !this.temaEscuro;
    const tickColor = isLight ? '#475569' : '#94a3b8';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255, 255, 255, 0.06)';
    const pointDefaultBorder = isLight ? '#0f172a' : 'rgba(255, 255, 255, 0.85)';
    const pointDefaultFill = isLight ? '#ffffff' : '#181a22';

    const dynamicBgColors = campanhasOrdenadas.map(c =>
      this.isCampanhaCampeao(c.resultado_playoffs) ? '#EAB308' : pointDefaultFill
    );
    const dynamicBorderColors = campanhasOrdenadas.map(c =>
      this.isCampanhaCampeao(c.resultado_playoffs) ? '#FEF08A' : (corTime || pointDefaultBorder)
    );

    const areaGradient = ctx.createLinearGradient(0, 0, 0, 220);
    areaGradient.addColorStop(0, `${corTime}40`);
    areaGradient.addColorStop(1, `${corTime}00`);

    this.dynastyChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Vitórias',
            data: winsData,
            borderColor: corTime,
            backgroundColor: areaGradient,
            fill: true,
            borderWidth: 2.5,
            pointBackgroundColor: dynamicBgColors,
            pointBorderColor: dynamicBorderColors,
            pointBorderWidth: 2,
            pointRadius: pointRadius,
            pointHoverRadius: 7,
            tension: 0.32,
            yAxisID: 'y'
          },
          {
            label: 'Seed (Classificação)',
            data: seedData,
            borderColor: isLight ? '#64748b' : corSecundaria,
            borderDash: [4, 4],
            backgroundColor: 'transparent',
            borderWidth: 1.75,
            pointBackgroundColor: isLight ? '#64748b' : corSecundaria,
            pointBorderColor: 'transparent',
            pointRadius: 3,
            pointHoverRadius: 5,
            tension: 0.32,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: true,
            align: 'end',
            labels: {
              color: tickColor,
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              font: { family: "'Barlow', sans-serif", size: 11, weight: '600' as any }
            }
          },
          tooltip: {
            backgroundColor: isLight ? 'rgba(15, 23, 42, 0.94)' : 'rgba(9, 9, 11, 0.94)',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(255, 255, 255, 0.12)',
            borderWidth: 1,
            padding: 10,
            titleFont: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '700' as any },
            bodyFont: { family: "'Barlow', sans-serif", size: 12 },
            callbacks: {
              label: (context) => {
                const idx = context.dataIndex;
                const camp = campanhasOrdenadas[idx];
                if (context.datasetIndex === 0) {
                  return ` Campanha: ${camp.recorde_wl || '?'} • ${camp.resultado_playoffs || 'Sem Playoffs'}`;
                } else {
                  return ` Seed na Conferência: ${camp.rank_conferencia ? camp.rank_conferencia + 'º' : 'N/A'}`;
                }
              }
            }
          }
        },
        scales: {
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            beginAtZero: true,
            max: 82,
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { family: "'JetBrains Mono', monospace", size: 10 } }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            reverse: true,
            min: 1,
            max: 15,
            grid: { drawOnChartArea: false },
            ticks: { color: tickColor, stepSize: 2, font: { family: "'JetBrains Mono', monospace", size: 10 } }
          },
          x: {
            grid: { display: false },
            ticks: { color: tickColor, maxRotation: 40, minRotation: 0, font: { family: "'JetBrains Mono', monospace", size: 10 } }
          }
        }
      }
    });
  }

  async adicionarCampanhaTime() {
    if (!this.novaCampanha.temporada) return alert('O ano da temporada é obrigatório!');
    if (!this.ligaId) return alert('Liga inválida para salvar a campanha.');
    this.salvandoCampanha = true;
    try {
      const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
      if (!timeAtivo) throw new Error('Nenhuma franquia ativa selecionada.');
      
      // Processa lesões (reseta campos se a checkbox for desmarcada e seta descrições)
      for (const campo of this.camposHierarquiaElenco) {
        if (!this.isLesionado[campo.key]) {
          (this.novaCampanha as any)[campo.lesaoKey] = null;
          (this.novaCampanha as any)[campo.lesaoDescKey] = null;
        } else {
          const desc = this.descLesao[campo.key];
          (this.novaCampanha as any)[campo.lesaoDescKey] = desc && desc.trim().length > 0 ? desc.trim() : null;
        }
      }

      const dadosParaSalvar = this.montarDadosCampanhaParaSalvar(timeAtivo.nome);

      if (this.editandoIdTime) {
        await this.supabaseService.atualizarCampanhaFranquia(this.editandoIdTime, dadosParaSalvar);
      } else {
        await this.supabaseService.salvarCampanhaFranquia(dadosParaSalvar);
      }

      // Se a franquia foi campeã da NBA nesta temporada, sincroniza automaticamente com História Geral e Rankings
      if (this.isCampanhaCampeao(dadosParaSalvar.resultado_playoffs)) {
        await this.sincronizarCampeaoComHistoriaGeral(dadosParaSalvar.temporada, timeAtivo.nome);
      }

      this.cancelarEdicaoTime();
      const campanhasBrutas = await this.supabaseService.getCampanhasDaFranquia(this.ligaId, timeAtivo.nome);
      this.campanhasTime = campanhasBrutas.map(camp => this.normalizarCampanhaCarregada(camp));
      
      // Sincroniza logo após salvar uma nova campanha
      await this.sincronizarEAtualizarIdolos(timeAtivo.nome);
      const lendasBrutas = await this.supabaseService.getHallDaFamaDaFranquia(this.ligaId, timeAtivo.nome);
      this.lendasTime = lendasBrutas.filter((l:any) => l.score !== -1000).map((l:any) => this.enriquecerLendaComEstatisticas(l)).sort((a, b) => (b.score || 0) - (a.score || 0));
      await this.carregarTrindadeDaImersao(timeAtivo.nome);
    } catch (error) {
      console.error('Erro ao salvar elenco:', error);
      alert('Erro ao salvar no banco.');
    } finally {
      this.salvandoCampanha = false;
      this.cdr.detectChanges();
    }
  }

  private async sincronizarCampeaoComHistoriaGeral(temporada: string, nomeFranquia: string): Promise<void> {
    if (!this.ligaId || !temporada || !nomeFranquia) return;
    try {
      const anoLimpo = temporada.trim();
      const existente = (this.temporadas || []).find(t => (t.temporada || '').trim() === anoLimpo);

      if (existente && existente.id) {
        const jaEhCampeao = (existente.campeao_nba || '').trim().toLowerCase() === nomeFranquia.trim().toLowerCase();
        if (!jaEhCampeao) {
          await this.supabaseService.atualizarTemporadaGeral(existente.id, { campeao_nba: nomeFranquia });
          await this.carregarHistorico();
        }
      } else {
        const novaTemp: ITemporadaGeral = {
          liga_id: this.ligaId,
          temporada: anoLimpo,
          campeao_oeste: null,
          campeao_leste: null,
          campeao_nba: nomeFranquia,
          resultado_finais: null,
          mvp: null,
          rookie_of_the_year: null,
          sixth_man: null,
          dpoy: null,
          mip: null,
          mvp_time: null,
          rookie_of_the_year_time: null,
          sixth_man_time: null,
          dpoy_time: null,
          mip_time: null,
          executivo_do_ano: null,
          executivo_do_ano_time: null,
          finals_mvp: null,
          finals_mvp_time: null
        };
        await this.supabaseService.salvarTemporadaGeral(novaTemp);
        await this.carregarHistorico();
      }
    } catch (err) {
      console.warn('Não foi possível sincronizar campeão com História Geral:', err);
    }
  }

  abrirModalFranquia() {
    this.modoPersonalizado = false; 
    this.mostrarModalFranquia = true;
  }

  fecharModalFranquia() {
    this.mostrarModalFranquia = false;
    this.novaFranquia = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null };
    this.modoPersonalizado = false;
  }

  async salvarTimePadrao(time: any) {
    this.novaFranquia = { nome: time.nome, corHex: time.corHex, corSecundaria: time.corSecundaria || '#000000', logo_url: null };
    await this.salvarNovaFranquia(); 
  }

  async salvarNovaFranquia() {
    if (!this.novaFranquia.nome) {
      alert('Digite o nome do time!');
      return;
    }

    this.salvandoFranquia = true;
    try {
      const timeCriado = await this.supabaseService.criarFranquia(
        this.ligaId!,
        this.novaFranquia.nome,
        this.novaFranquia.corHex,
        this.novaFranquia.corSecundaria,
        this.novaFranquia.logo_url
      );
      
      this.franquias.push(timeCriado);
      this.trocarAba(timeCriado.id); 
      this.fecharModalFranquia();
      
    } catch (error: any) {
      console.error('Erro ao salvar time:', error);
      alert('Erro ao criar franquia. Esse nome já existe neste save?');
    } finally {
      this.salvandoFranquia = false;
      this.cdr.detectChanges();
    }
  }

  async processarCSV(event: any) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    this.carregando = true;
    this.cdr.detectChanges();

    const leitor = new FileReader();
    leitor.onload = async (e: any) => {
      const texto = e.target.result;
      const linhas = texto.split('\n');
      const cabecalho = linhas[0].toLowerCase().replace(/\r/g, '').split(',');
      const registrosParaSalvar: any[] = [];

      for (let i = 1; i < linhas.length; i++) {
        const linha = linhas[i].replace(/\r/g, '').trim();
        if (!linha) continue; 

        const colunas = linha.split(',');
        const dadosTemporada: any = { liga_id: this.ligaId };

        cabecalho.forEach((nomeColuna: string, index: number) => {
          const chave = nomeColuna.trim();
          if (chave) {
            dadosTemporada[chave] = colunas[index]?.trim() || null;
          }
        });
        registrosParaSalvar.push(dadosTemporada);
      }

      try {
        const { error } = await this.supabaseService.supabase.from('historia_geral').insert(registrosParaSalvar);
        if (error) throw error;
        alert(`Sucesso! ${registrosParaSalvar.length} temporadas importadas.`);
        await this.carregarHistorico(); 
      } catch (error) {
        console.error('Erro na importação em lote:', error);
        alert('Erro ao importar planilha. Verifique se os nomes das colunas estão iguais aos do banco de dados.');
      } finally {
        this.carregando = false;
        this.cdr.detectChanges();
        event.target.value = '';
      }
    };
    leitor.readAsText(arquivo);
  }

  // --- Funções do Modal do Ídolo ---
  abrirModalNovoIdolo() {
    this.idoloSelecionado = {
      id: null,
      franquia_id: this.getNomeAbaAtiva(),
      nome: '',
      numero_camisa: '',
      categoria: 'Jogador',
      motivo: '',
      score: 0,
      isNovo: true
    };
  }

  enriquecerLendaComEstatisticas(lenda: any) {
    const anosTitulos: string[] = [];
    const anosMvp: string[] = [];
    const anosDpoy: string[] = [];
    const anosRoy: string[] = [];
    const anosSexto: string[] = [];
    const historicoOvr: { temporada: string, ovr: number }[] = [];
    let maxOvr = 0;
    
    const nomeLimpado = SupabaseService.normalizarNomeJogador(lenda.nome);
    
    if (nomeLimpado && this.campanhasTime) {
      for (const campanha of this.campanhasTime) {
        const temporadaGeral = this.temporadas.find(t => t.temporada === campanha.temporada);
        
        const jogadoresElenco = [
          { nome: campanha.pg, ovr: campanha.pg_ovr },
          { nome: campanha.sg, ovr: campanha.sg_ovr },
          { nome: campanha.sf, ovr: campanha.sf_ovr },
          { nome: campanha.pf, ovr: campanha.pf_ovr },
          { nome: campanha.c, ovr: campanha.c_ovr },
          { nome: campanha.sexto_homem, ovr: campanha.sexto_homem_ovr },
          { nome: campanha.draftado, ovr: campanha.draftado_ovr }
        ];

        const jogadorStats = jogadoresElenco.find(n => n.nome && SupabaseService.normalizarNomeJogador(n.nome) === nomeLimpado);

        if (jogadorStats) {
          const ovr = Number(jogadorStats.ovr) || 0;
          if (ovr > 0) {
            historicoOvr.push({ temporada: campanha.temporada, ovr });
          }
          if (ovr > maxOvr) maxOvr = ovr;

          if (temporadaGeral?.campeao_nba === this.getNomeAbaAtiva()) {
            anosTitulos.push(campanha.temporada);
          }
          
          if (temporadaGeral) {
            const verificarPremio = (campoPremio: string | null | undefined) => {
               return SupabaseService.normalizarNomeJogador(campoPremio) === nomeLimpado;
            };

            if (verificarPremio(temporadaGeral.mvp)) anosMvp.push(campanha.temporada);
            if (verificarPremio(temporadaGeral.dpoy)) anosDpoy.push(campanha.temporada);
            if (verificarPremio(temporadaGeral.rookie_of_the_year)) anosRoy.push(campanha.temporada);
            if (verificarPremio(temporadaGeral.sixth_man)) anosSexto.push(campanha.temporada);
          }
        }
      }
    }

    lenda.anosTitulos = anosTitulos;
    lenda.anosMvp = anosMvp;
    lenda.anosDpoy = anosDpoy;
    lenda.anosRoy = anosRoy;
    lenda.anosSexto = anosSexto;
    lenda.maxOvr = maxOvr;
    lenda.historicoOvr = historicoOvr.sort((a, b) => {
      const getYear = (t: string) => parseInt(t.split('-')[0], 10);
      return getYear(a.temporada) - getYear(b.temporada);
    });
    return lenda;
  }

  abrirModalIdolo(idolo: any) {
    this.idoloSelecionado = { ...idolo }; // Cria uma cópia para edição local
    this.idoloSelecionado = this.enriquecerLendaComEstatisticas(this.idoloSelecionado);
  }

  onLendaMouseMove(e: MouseEvent) {
    const card = e.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;

    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
    card.style.setProperty('--bg-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--bg-y', `${(y / rect.height) * 100}%`);
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  }

  onLendaMouseLeave(e: MouseEvent) {
    const card = e.currentTarget as HTMLElement;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.setProperty('--x', `50%`);
    card.style.setProperty('--y', `50%`);
    card.style.setProperty('--bg-x', '50%');
    card.style.setProperty('--bg-y', '50%');
  }

  fecharModalIdolo() {
    this.idoloSelecionado = null;
  }

  async salvarEdicaoIdolo() {
    if (!this.idoloSelecionado) return;
    if (!this.idoloSelecionado.isNovo && !this.idoloSelecionado.id) return;
    if (this.idoloSelecionado.isNovo && !this.idoloSelecionado.nome) {
      alert('Por favor, informe o nome do ídolo.');
      return;
    }

    this.salvandoIdoloEditado = true;
    try {
      if (this.idoloSelecionado.isNovo) {
        const payload = {
          franquia_id: this.idoloSelecionado.franquia_id,
          nome: this.idoloSelecionado.nome,
          numero_camisa: this.idoloSelecionado.numero_camisa,
          categoria: this.idoloSelecionado.categoria,
          motivo: this.idoloSelecionado.motivo,
          score: this.idoloSelecionado.score || 50 // Manual idols get a default minimum score so they appear if user forgets
        };
        const { data, error } = await this.supabaseService.supabase
          .from('hall_da_fama')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        
        // Add to local list and resort
        this.lendasTime.push(data);
        this.lendasTime.sort((a, b) => (b.score || 0) - (a.score || 0));
      } else {
        // Atualiza diretamente na tabela hall_da_fama
        const { error } = await this.supabaseService.supabase
          .from('hall_da_fama')
          .update({
            numero_camisa: this.idoloSelecionado.numero_camisa,
            motivo: this.idoloSelecionado.motivo,
            score: this.idoloSelecionado.score,
            categoria: this.idoloSelecionado.categoria
          })
          .eq('id', this.idoloSelecionado.id);
          
        if (error) throw error;
        
        // Atualiza o card local para refletir imediatamente e reordena a prateleira
        const idx = this.lendasTime.findIndex(l => l.id === this.idoloSelecionado.id);
        if (idx !== -1) {
          this.lendasTime[idx] = { ...this.idoloSelecionado };
          this.lendasTime.sort((a, b) => (b.score || 0) - (a.score || 0));
        }
      }
      this.fecharModalIdolo();
    } catch (error) {
      console.error('Erro ao editar ídolo:', error);
      alert('Não foi possível salvar as alterações no ídolo.');
    } finally {
      this.salvandoIdoloEditado = false;
      this.cdr.detectChanges();
    }
  }

    async deletarIdolo() {
    if (!this.idoloSelecionado || this.idoloSelecionado.isNovo) return;
    if (!confirm(`Tem certeza que deseja excluir a lenda ${this.idoloSelecionado.nome}?`)) return;

    this.salvandoIdoloEditado = true;
    try {
      // Ao invés de deletar (o que faria o auto-sync recriar), nós "banimos" setando score = -1000
      await this.supabaseService.supabase.from('hall_da_fama')
        .update({ score: -1000, categoria: 'REMOVIDO' })
        .eq('id', this.idoloSelecionado.id);
        
      this.lendasTime = this.lendasTime.filter(l => l.id !== this.idoloSelecionado.id);
      this.fecharModalIdolo();
      alert('Ídolo excluído com sucesso! Ele não aparecerá mais.');
    } catch (error) {
      console.error('Erro ao deletar ídolo:', error);
      alert('Não foi possível excluir o ídolo.');
    } finally {
      this.salvandoIdoloEditado = false;
      this.cdr.detectChanges();
    }
  }

  async sincronizarEAtualizarIdolos(nomeFranquia: string) {
    if (!this.ligaId) return;
    
    // 1. Dicionário para agregar estatísticas
    const statsJogadores: Record<string, JogadorStatsFranquia> = {};

    // 2. Extrair os jogadores que jogaram no time
    for (const campanha of this.campanhasTime) {
      const temporadaGeral = this.temporadas.find(t => t.temporada === campanha.temporada);
      
      let isCampeao = this.isCampanhaCampeao(campanha.resultado_playoffs);
      if (!isCampeao && temporadaGeral?.campeao_nba) {
         const nfLimpo = nomeFranquia.trim().toLowerCase();
         const cNba = temporadaGeral.campeao_nba.trim().toLowerCase();
         if (nfLimpo.includes(cNba) || cNba.includes(nfLimpo)) {
             isCampeao = true;
         }
      }
      
      const jogadoresElenco = [
        { nome: campanha.pg, ovr: campanha.pg_ovr },
        { nome: campanha.sg, ovr: campanha.sg_ovr },
        { nome: campanha.sf, ovr: campanha.sf_ovr },
        { nome: campanha.pf, ovr: campanha.pf_ovr },
        { nome: campanha.c, ovr: campanha.c_ovr },
        { nome: campanha.sexto_homem, ovr: campanha.sexto_homem_ovr },
        { nome: campanha.draftado, ovr: campanha.draftado_ovr }
      ];

      for (const jogador of jogadoresElenco) {
        if (!jogador.nome || jogador.nome.trim() === '') continue;
        const nomeLimpado = SupabaseService.normalizarNomeJogador(jogador.nome);
        if (!nomeLimpado) continue;
        
        if (!statsJogadores[nomeLimpado]) {
          statsJogadores[nomeLimpado] = {
            temporadasJogadas: 0,
            titulos: 0,
            mvps: 0,
            dpoyOuRoy: 0,
            sextoHomem: 0,
            peakOvr: 0
          };
        }

        const st = statsJogadores[nomeLimpado];
        st.temporadasJogadas += 1;
        if (isCampeao) st.titulos += 1;
        
        const ovr = Number(jogador.ovr) || 0;
        if (ovr > st.peakOvr) st.peakOvr = ovr;

        if (temporadaGeral) {
          const verificarPremio = (campoPremio: string | null | undefined) => {
             return SupabaseService.normalizarNomeJogador(campoPremio) === nomeLimpado;
          };

          if (verificarPremio(temporadaGeral.mvp)) st.mvps += 1;
          if (verificarPremio(temporadaGeral.dpoy) || verificarPremio(temporadaGeral.rookie_of_the_year)) st.dpoyOuRoy += 1;
          if (verificarPremio(temporadaGeral.sixth_man)) st.sextoHomem += 1;
        }
      }
    }

    // 3. Processar Tiers e Preparar Array
    const lendasParaSalvar: any[] = [];
    const idsParaDeletar: string[] = [];
    const lendasExistentes = await this.supabaseService.getHallDaFamaDaFranquia(this.ligaId, nomeFranquia);

    // Iteramos pelo nome ORIGINAL que encontramos (para salvar bonitinho), então precisamos de um map reverso
    // Vamos reconstruir para ter o nome formatado corretamente
    const nomeFormatadoMap: Record<string, string> = {};
    for (const campanha of this.campanhasTime) {
      [campanha.pg, campanha.sg, campanha.sf, campanha.pf, campanha.c, campanha.sexto_homem, campanha.draftado].forEach(nomeBruto => {
        if (nomeBruto) {
           const limpado = SupabaseService.normalizarNomeJogador(nomeBruto);
           if (!nomeFormatadoMap[limpado]) {
             nomeFormatadoMap[limpado] = SupabaseService.limparNomeJogador(nomeBruto);
           }
        }
      });
    }

    for (const [nomeLimpado, stats] of Object.entries(statsJogadores)) {
      const resultado = this.idolCalculator.calcularStatusIdolo(stats);
              const lendaExistente = lendasExistentes.find(l => SupabaseService.normalizarNomeJogador(l.nome) === nomeLimpado);
  
        // Pula se a lenda foi "excluída" pelo usuário (score -1000)
        if (lendaExistente && lendaExistente.score === -1000) {
          continue;
        }

        if (resultado.isIdolo) {
        const nomeDisplay = nomeFormatadoMap[nomeLimpado] || nomeLimpado;
        
        let finalScore = resultado.scoreTotal;
        let finalCategoria = resultado.nivel;
        let finalMotivo = resultado.badgeCompleto;

        // Se o usuário editou manualmente o score para ser MAIOR que o calculado, preservamos a edição manual!
        if (lendaExistente && lendaExistente.score && lendaExistente.score > finalScore) {
          finalScore = lendaExistente.score;
          finalCategoria = lendaExistente.categoria || finalCategoria;
          finalMotivo = lendaExistente.motivo || finalMotivo;
        }

        lendasParaSalvar.push({
          ...(lendaExistente && lendaExistente.id ? { id: lendaExistente.id } : {}),
          liga_id: this.ligaId,
          franquia: nomeFranquia,
          nome: nomeDisplay,
          categoria: finalCategoria,
          motivo: finalMotivo,
          score: finalScore,
          numero_camisa: lendaExistente ? lendaExistente.numero_camisa : ''
        });
      } else {
        // Se não atingiu o critério, mas o usuário manualmente deu um score alto (ex: 50+) para forçar a entrada:
        if (lendaExistente && lendaExistente.score && lendaExistente.score >= 50) {
           lendasParaSalvar.push(lendaExistente); // Mantém a lenda manual intocada!
        } else if (lendaExistente && lendaExistente.id) {
           idsParaDeletar.push(lendaExistente.id);
        }
      }
    }

    // Identificar lendas no banco que não têm MAIS jogador nas campanhas (foram apagadas as campanhas ou criadas manualmente)
    for (const lenda of lendasExistentes) {
      const nomeLimpado = SupabaseService.normalizarNomeJogador(lenda.nome);
      if (!statsJogadores[nomeLimpado] && lenda.id && !idsParaDeletar.includes(lenda.id)) {
        // Preserva técnicos, donos e jogadores adicionados manualmente com score alto
        if (lenda.categoria === 'Técnico' || lenda.categoria === 'Dono/Executivo' || (lenda.score && lenda.score >= 50)) {
          continue; 
        }
        idsParaDeletar.push(lenda.id);
      }
    }

    // 4. Salvar tudo
    try {
      await this.supabaseService.salvarOuAtualizarHallDaFama(lendasParaSalvar, idsParaDeletar);
    } catch (error) {
      console.error('Erro ao sincronizar Ídolos automaticamente:', error);
    }
  }

  async processarCSVTime(event: any) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
    if (!timeAtivo) return alert('Nenhum time selecionado para importar!');

    this.carregandoTime = true;
    this.cdr.detectChanges();

    const leitor = new FileReader();
    leitor.onload = async (e: any) => {
      const texto = e.target.result;
      const linhas = texto.split('\n');
      const cabecalho = linhas[0].toLowerCase().replace(/\r/g, '').split(',');
      const registrosParaSalvar: any[] = [];

      for (let i = 1; i < linhas.length; i++) {
        const linha = linhas[i].replace(/\r/g, '').trim();
        if (!linha) continue;

        const colunas = linha.split(',');
        const dadosCampanha: any = { liga_id: this.ligaId, franquia: timeAtivo.nome };

        cabecalho.forEach((nomeColuna: string, index: number) => {
          const chave = nomeColuna.trim();
          if (chave) dadosCampanha[chave] = colunas[index]?.trim() || null;
        });
        registrosParaSalvar.push(dadosCampanha);
      }

      try {
        const { error } = await this.supabaseService.supabase.from('campanhas_franquias').insert(registrosParaSalvar);
        if (error) throw error;
        alert(`Sucesso! ${registrosParaSalvar.length} campanhas importadas para o ${timeAtivo.nome}.`);
        this.campanhasTime = await this.supabaseService.getCampanhasDaFranquia(this.ligaId!, timeAtivo.nome);
      } catch (error) {
        console.error('Erro na importação do time:', error);
        alert('Erro ao importar. O Excel está com o cabeçalho igual ao do banco?');
      } finally {
        this.carregandoTime = false;
        this.cdr.detectChanges();
        event.target.value = '';
      }
    };
    leitor.readAsText(arquivo);
  }

  editarTemporadaGeral(temp: any) {
    this.editandoIdGeral = temp.id;
    this.novaTemporada = { ...temp }; 
    this.mostrarFormulario = true; 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editarCampanhaTime(camp: ICampanhaFranquia) {
    this.editandoIdTime = camp.id ?? null;
    const c = this.normalizarCampanhaCarregada(camp);
    this.novaCampanha = {
      ...this.getCampanhaInicial(),
      temporada: c.temporada,
      recorde_wl: c.recorde_wl ?? '',
      rank_conferencia: c.rank_conferencia,
      resultado_playoffs: c.resultado_playoffs ?? '',
      pg: c.pg ?? '', sg: c.sg ?? '', sf: c.sf ?? '', pf: c.pf ?? '', c: c.c ?? '',
      sexto_homem: c.sexto_homem ?? '', draftado: c.draftado ?? '', observacoes: c.observacoes ?? '',
      pg_ovr: c.pg_ovr, sg_ovr: c.sg_ovr, sf_ovr: c.sf_ovr, pf_ovr: c.pf_ovr, c_ovr: c.c_ovr,
      sexto_homem_ovr: c.sexto_homem_ovr, draftado_ovr: c.draftado_ovr,
      pg_status: c.pg_status, sg_status: c.sg_status, sf_status: c.sf_status,
      pf_status: c.pf_status, c_status: c.c_status,
      sexto_homem_status: c.sexto_homem_status, draftado_status: c.draftado_status,
      pg_lesao: c.pg_lesao ?? null, sg_lesao: c.sg_lesao ?? null, sf_lesao: c.sf_lesao ?? null,
      pf_lesao: c.pf_lesao ?? null, c_lesao: c.c_lesao ?? null,
      sexto_homem_lesao: c.sexto_homem_lesao ?? null, draftado_lesao: c.draftado_lesao ?? null,
      pg_lesao_desc: c.pg_lesao_desc ?? null, sg_lesao_desc: c.sg_lesao_desc ?? null, sf_lesao_desc: c.sf_lesao_desc ?? null,
      pf_lesao_desc: c.pf_lesao_desc ?? null, c_lesao_desc: c.c_lesao_desc ?? null,
      sexto_homem_lesao_desc: c.sexto_homem_lesao_desc ?? null, draftado_lesao_desc: c.draftado_lesao_desc ?? null
    };
    
    this.isLesionado = {};
    this.descLesao = {};
    for (const key of ['pg', 'sg', 'sf', 'pf', 'c', 'sexto_homem', 'draftado']) {
      if ((c as any)[key + '_lesao']) {
        this.isLesionado[key] = true;
        this.descLesao[key] = (c as any)[key + '_lesao_desc'] || '';
      }
    }
    this.mostrarFormularioTime = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicaoGeral() {
    this.editandoIdGeral = null;
    this.novaTemporada = this.getTemporadaInicial();
    this.mostrarFormulario = false;
  }

  cancelarEdicaoTime() {
    this.editandoIdTime = null;
    this.novaCampanha = this.getCampanhaInicial();
    this.isLesionado = {};
    this.descLesao = {};
    this.mostrarFormularioTime = false;
  }
  
  getCorFranquia(nomeTime: string | null | undefined): string | null {
    if (!nomeTime) return null;
    const busca = nomeTime.toLowerCase().trim();
    const franquia = this.franquias.find(f => {
      const nomeFranquia = f.nome.toLowerCase();
      return nomeFranquia.includes(busca) || busca.includes(nomeFranquia);
    });
    return franquia ? franquia.cor_hex : null;
  }

  getNomeAbaAtiva(): string {
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    return franquia ? franquia.nome : '';
  }

  getLogoFranquiaAtiva(): string | null {
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    return franquia ? this.getLogoDisplay(franquia.logo_url) : null;
  }

  getCorAbaAtiva(): string {
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    return franquia ? franquia.cor_hex : '#FDB927';
  }

  getCorSecundariaAbaAtiva(): string {
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    if (franquia?.cor_secundaria && franquia.cor_secundaria !== '#000000') {
      return franquia.cor_secundaria;
    }

    const nomeTime = this.getNomeAbaAtiva().toLowerCase();
    if (this.cacheCorSec[nomeTime]) {
      return this.cacheCorSec[nomeTime];
    }
    
    const busca = Object.keys(NBA_TEAMS_INFO).find(k => nomeTime.includes(k));
    if (busca) {
      this.cacheCorSec[nomeTime] = NBA_TEAMS_INFO[busca].sec;
      return this.cacheCorSec[nomeTime];
    }
    
    this.cacheCorSec[nomeTime] = 'rgba(255,255,255,0.1)';
    return this.cacheCorSec[nomeTime];
  }

  private cacheFotosAuto: Record<string, string> = {};
  private buscandoFotoAuto = new Set<string>();

  getFotoJogador(nome: string | null | undefined): string {
    if (!nome) return '';
    const nomeLimpo = this.limparNomeJogador(nome);
    const fotoCustom = this.getFotoCustomByNome(nome);
    if (fotoCustom?.foto_url) return fotoCustom.foto_url;

    const busca = SupabaseService.normalizarNomeJogador(nome);
    const chavesOrdenadas = Object.keys(NBA_PLAYERS).sort((a, b) => b.length - a.length);
    const chaveEncontrada = chavesOrdenadas.find(nomeEstrela => busca.includes(nomeEstrela));
    const valorNba = chaveEncontrada ? NBA_PLAYERS[chaveEncontrada] : null;

    if (valorNba) {
      if (valorNba.startsWith('http')) {
        return valorNba;
      }
      return `https://cdn.nba.com/headshots/nba/latest/1040x760/${valorNba}.png`;
    }

    if (this.cacheFotosAuto[busca]) {
      return this.cacheFotosAuto[busca];
    }

    if (nomeLimpo.length >= 4 && !this.buscandoFotoAuto.has(busca)) {
      this.buscandoFotoAuto.add(busca);
      this.buscarFotoWikipediaAsync(nomeLimpo, busca);
    }

    return `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeLimpo)}&background=0f172a&color=FDB927&size=150&font-size=0.4&bold=true`;
  }

  private async buscarFotoWikipediaAsync(nomeLimpo: string, chaveBusca: string): Promise<void> {
    try {
      const tituloWiki = encodeURIComponent(nomeLimpo.trim().replace(/\s+/g, '_'));
      const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${tituloWiki}`);
      if (!resp.ok) return;
      const dados = await resp.json();
      const textoContexto = `${dados?.description || ''} ${dados?.extract || ''}`.toLowerCase();
      const ehBasquete = textoContexto.includes('basketball') || textoContexto.includes('nba');
      const thumbUrl = dados?.thumbnail?.source;
      if (ehBasquete && thumbUrl) {
        this.cacheFotosAuto[chaveBusca] = thumbUrl;
        this.cdr.detectChanges();
      }
    } catch {
      // Silencioso: mantém fallback ui-avatars caso offline ou não encontrado
    }
  }

  async carregarFotosJogadoresCustom() {
    if (!this.ligaId) return;
    try {
      const fotos = await this.supabaseService.getFotosJogadoresCustomPorLiga(this.ligaId);
      const mapa: Record<string, IJogadorFotoCustom> = {};
      fotos.forEach(foto => {
        const chave = SupabaseService.normalizarNomeJogador(foto.jogador_nome_normalizado || foto.jogador_nome);
        if (chave) mapa[chave] = foto;
      });
      this.fotosJogadoresCustom = mapa;
    } catch (error) {
      console.error('Erro ao carregar fotos customizadas:', error);
      this.fotosJogadoresCustom = {};
    }
  }

  getJogadoresElencoCampanhaAtual(): IJogadorElencoFotoItem[] {
    const lista: IJogadorElencoFotoItem[] = [];
    const vistos = new Set<string>();

    for (const campo of this.camposHierarquiaElenco) {
      const valorBruto = String(this.novaCampanha[campo.key] || '').trim();
      if (!valorBruto) continue;

      const nomes = campo.key === 'draftado'
        ? this.extrairNomesDoCampoDraft(valorBruto)
        : [valorBruto];

      const ovrCampo = this.sanitizarOvr(this.novaCampanha[campo.ovrKey] as number | null);

      for (const nomeBruto of nomes) {
        const nomeChave = SupabaseService.normalizarNomeJogador(nomeBruto);
        if (!nomeChave || vistos.has(nomeChave)) continue;
        vistos.add(nomeChave);
        lista.push({
          posicao: campo.label,
          nomeBruto: SupabaseService.limparNomeJogador(nomeBruto),
          nomeExibicao: this.getNomeJogadorExibicao(nomeBruto, ovrCampo),
          nomeChave,
          ovr: ovrCampo
        });
      }
    }

    return lista;
  }

  extrairNomesDoCampoDraft(texto: string): string[] {
    return texto
      .split(/[,;|]|\n/)
      .map(parte => parte.trim())
      .filter(Boolean);
  }

  dispararUploadFotoJogador(jogador: IJogadorElencoFotoItem) {
    this.uploadFotoJogadorAlvo = jogador.nomeBruto;
    this.fotoElencoInput?.nativeElement.click();
  }

  async processarUploadFotoElenco(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    const nomeAlvo = this.uploadFotoJogadorAlvo;

    if (!file || !nomeAlvo) {
      target.value = '';
      return;
    }
    if (!this.ligaId) {
      alert('Liga inválida para salvar foto.');
      target.value = '';
      return;
    }

    const nomeNormalizado = SupabaseService.normalizarNomeJogador(nomeAlvo);
    this.salvandoFotoJogadorChave = nomeNormalizado;

    try {
      const fotoBase64 = await this.fileToBase64(file);
      let fotoFinal = fotoBase64;
      let origem: 'base64' | 'supabase' = 'base64';

      if (this.uploadFotoModo === 'supabase') {
        try {
          fotoFinal = await this.supabaseService.uploadFotoJogadorStorage(this.ligaId, nomeNormalizado, file);
          origem = 'supabase';
        } catch {
          origem = 'base64';
        }
      }

      const fotoPersistida = await this.supabaseService.upsertFotoJogadorCustom({
        liga_id: this.ligaId,
        jogador_nome: SupabaseService.limparNomeJogador(nomeAlvo),
        jogador_nome_normalizado: nomeNormalizado,
        foto_url: fotoFinal,
        origem
      });
      this.fotosJogadoresCustom[nomeNormalizado] = fotoPersistida;
    } catch (error) {
      console.error('Erro ao processar upload da foto:', error);
      alert('Não foi possível salvar a foto personalizada do jogador.');
    } finally {
      this.salvandoFotoJogadorChave = null;
      this.uploadFotoJogadorAlvo = null;
      target.value = '';
      this.cdr.detectChanges();
    }
  }

  async removerFotoJogadorCustom(nomeJogador: string) {
    const chave = SupabaseService.normalizarNomeJogador(nomeJogador);
    if (!chave || !this.fotosJogadoresCustom[chave]) return;
    if (!this.ligaId) return;
    try {
      await this.supabaseService.deletarFotoJogadorCustom(this.ligaId, nomeJogador);
      delete this.fotosJogadoresCustom[chave];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Erro ao remover foto customizada:', error);
      alert('Não foi possível remover a foto personalizada.');
    }
  }

  getFotoCustomByNome(nomeJogador: string | null | undefined): IJogadorFotoCustom | null {
    if (!nomeJogador) return null;
    const chave = SupabaseService.normalizarNomeJogador(nomeJogador);
    if (this.fotosJogadoresCustom[chave]) return this.fotosJogadoresCustom[chave];

    const parcial = Object.entries(this.fotosJogadoresCustom).find(([k]) =>
      k.includes(chave) || chave.includes(k)
    );
    return parcial ? parcial[1] : null;
  }

  possuiFotoCustom(nomeJogador: string): boolean {
    return !!this.getFotoCustomByNome(nomeJogador);
  }

  trackByJogadorFoto(_index: number, item: IJogadorElencoFotoItem): string {
    return item.nomeChave;
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  limparNomeJogador(nome: string | null | undefined): string {
    return SupabaseService.limparNomeJogador(nome);
  }

  calcularTop3() {
    const baseTimes: { [key: string]: number } = {
      'Boston Celtics': 14, 'Los Angeles Lakers': 8, 'Philadelphia 76ers': 3,
      'Golden State Warriors': 3, 'New York Knicks': 2, 'Milwaukee Bucks': 1,
      'Portland Trail Blazers': 1, 'Seattle SuperSonics': 1, 'Washington Bullets': 1,
      'Sacramento Kings': 1, 'Atlanta Hawks': 1, 'Baltimore Bullets': 1
    };
    const baseMVP: { [key: string]: number } = {
      'Kareem Abdul-Jabbar': 6, 'Bill Russell': 5, 'Wilt Chamberlain': 4,
      'Moses Malone': 3, 'Bob Pettit': 2, 'Julius Erving': 1, 'Bob Cousy': 1,
      'Oscar Robertson': 1, 'Wes Unseld': 1, 'Willis Reed': 1, 'Dave Cowens': 1,
      'Bob McAdoo': 1, 'Bill Walton': 1
    };
    const baseDPOY: { [key: string]: number } = { 'Sidney Moncrief': 1 };

    const contagemTimes = { ...baseTimes };
    const contagemMVP = { ...baseMVP };
    const contagemDPOY = { ...baseDPOY };

    const normalizarChaveTexto = (texto: string) =>
      texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[’'`]/g, "'")
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

    const normalizarTime = (nome: string | null | undefined) => {
      if (!nome) return null;
      const limpo = nome.trim();
      if (!limpo || limpo === '-' || limpo === '—') return null;
      const nomeLimpo = normalizarChaveTexto(limpo);
      const mapaTimes: { [key: string]: string } = {
        'lakers': 'Los Angeles Lakers', 'la lakers': 'Los Angeles Lakers', 'los angeles lakers': 'Los Angeles Lakers',
        'celtics': 'Boston Celtics', 'boston': 'Boston Celtics', 'boston celtics': 'Boston Celtics',
        'sixers': 'Philadelphia 76ers', '76ers': 'Philadelphia 76ers', 'philly': 'Philadelphia 76ers', 'philadelphia': 'Philadelphia 76ers', 'philadelphia 76ers': 'Philadelphia 76ers',
        'warriors': 'Golden State Warriors', 'golden state': 'Golden State Warriors', 'golden state warriors': 'Golden State Warriors',
        'knicks': 'New York Knicks', 'ny knicks': 'New York Knicks', 'new york': 'New York Knicks', 'new york knicks': 'New York Knicks',
        'bucks': 'Milwaukee Bucks', 'milwaukee': 'Milwaukee Bucks', 'milwaukee bucks': 'Milwaukee Bucks',
        'blazers': 'Portland Trail Blazers', 'trail blazers': 'Portland Trail Blazers', 'portland': 'Portland Trail Blazers', 'portland trail blazers': 'Portland Trail Blazers',
        'sonics': 'Seattle SuperSonics', 'supersonics': 'Seattle SuperSonics', 'seattle': 'Seattle SuperSonics', 'seattle supersonics': 'Seattle SuperSonics',
        'bullets': 'Washington Bullets', 'washington bullets': 'Washington Bullets', 'washington': 'Washington Wizards', 'wizards': 'Washington Wizards', 'washington wizards': 'Washington Wizards',
        'kings': 'Sacramento Kings', 'sacramento': 'Sacramento Kings', 'sacramento kings': 'Sacramento Kings',
        'hawks': 'Atlanta Hawks', 'atlanta': 'Atlanta Hawks', 'atlanta hawks': 'Atlanta Hawks',
        'bulls': 'Chicago Bulls', 'chicago': 'Chicago Bulls', 'chicago bulls': 'Chicago Bulls',
        'spurs': 'San Antonio Spurs', 'san antonio': 'San Antonio Spurs', 'san antonio spurs': 'San Antonio Spurs',
        'pistons': 'Detroit Pistons', 'detroit': 'Detroit Pistons', 'detroit pistons': 'Detroit Pistons',
        'rockets': 'Houston Rockets', 'houston': 'Houston Rockets', 'houston rockets': 'Houston Rockets',
        'heat': 'Miami Heat', 'miami': 'Miami Heat', 'miami heat': 'Miami Heat',
        'mavs': 'Dallas Mavericks', 'mavericks': 'Dallas Mavericks', 'dallas': 'Dallas Mavericks', 'dallas mavericks': 'Dallas Mavericks',
        'nuggets': 'Denver Nuggets', 'denver': 'Denver Nuggets', 'denver nuggets': 'Denver Nuggets',
        'suns': 'Phoenix Suns', 'phoenix': 'Phoenix Suns', 'phoenix suns': 'Phoenix Suns',
        'jazz': 'Utah Jazz', 'utah': 'Utah Jazz', 'utah jazz': 'Utah Jazz',
        'pacers': 'Indiana Pacers', 'indiana': 'Indiana Pacers', 'indiana pacers': 'Indiana Pacers',
        'magic': 'Orlando Magic', 'orlando': 'Orlando Magic', 'orlando magic': 'Orlando Magic',
        'cavs': 'Cleveland Cavaliers', 'cavaliers': 'Cleveland Cavaliers', 'cleveland': 'Cleveland Cavaliers', 'cleveland cavaliers': 'Cleveland Cavaliers',
        'raptors': 'Toronto Raptors', 'toronto': 'Toronto Raptors', 'toronto raptors': 'Toronto Raptors',
        'hornets': 'Charlotte Hornets', 'charlotte': 'Charlotte Hornets', 'charlotte hornets': 'Charlotte Hornets',
        'bobcats': 'Charlotte Bobcats', 'charlotte bobcats': 'Charlotte Bobcats',
        'nets': 'Brooklyn Nets', 'brooklyn': 'Brooklyn Nets', 'new jersey nets': 'Brooklyn Nets', 'new jersey': 'Brooklyn Nets', 'brooklyn nets': 'Brooklyn Nets',
        'timberwolves': 'Minnesota Timberwolves', 'wolves': 'Minnesota Timberwolves', 'minnesota': 'Minnesota Timberwolves', 'minnesota timberwolves': 'Minnesota Timberwolves',
        'pelicans': 'New Orleans Pelicans', 'new orleans': 'New Orleans Pelicans', 'new orleans pelicans': 'New Orleans Pelicans',
        'grizzlies': 'Memphis Grizzlies', 'memphis': 'Memphis Grizzlies', 'vancouver grizzlies': 'Memphis Grizzlies', 'memphis grizzlies': 'Memphis Grizzlies',
        'clippers': 'LA Clippers', 'la clippers': 'LA Clippers', 'los angeles clippers': 'LA Clippers', 'san diego clippers': 'LA Clippers',
        'thunder': 'Oklahoma City Thunder', 'okc': 'Oklahoma City Thunder', 'okc thunder': 'Oklahoma City Thunder', 'oklahoma city': 'Oklahoma City Thunder', 'oklahoma city thunder': 'Oklahoma City Thunder'
      };
      if (mapaTimes[nomeLimpo]) return mapaTimes[nomeLimpo];
      const chaveExistente = Object.keys(contagemTimes).find(k => normalizarChaveTexto(k) === nomeLimpo);
      return chaveExistente || limpo;
    };

    const normalizarJogador = (nome: string | null | undefined, base: { [key: string]: number }) => {
      if (!nome) return null;
      const nomeLimpo = this.limparNomeJogador(nome).trim();
      if (!nomeLimpo || nomeLimpo === '-' || nomeLimpo === '—') return null;
      const chaveBusca = normalizarChaveTexto(nomeLimpo);
      const chaveExistente = Object.keys(base).find(k => normalizarChaveTexto(k) === chaveBusca);
      return chaveExistente ? chaveExistente : nomeLimpo;
    };

    this.temporadas.forEach(temp => {
      const time = normalizarTime(temp.campeao_nba);
      if (time) contagemTimes[time] = (contagemTimes[time] || 0) + 1;
      const mvp = normalizarJogador(temp.mvp, contagemMVP);
      if (mvp) contagemMVP[mvp] = (contagemMVP[mvp] || 0) + 1;
      const dpoy = normalizarJogador(temp.dpoy, contagemDPOY);
      if (dpoy) contagemDPOY[dpoy] = (contagemDPOY[dpoy] || 0) + 1;
    });

    this.topCampeoes = Object.keys(contagemTimes).map(nome => ({ nome, total: contagemTimes[nome] })).sort((a, b) => b.total - a.total);
    this.topMVPs = Object.keys(contagemMVP).map(nome => ({ nome, total: contagemMVP[nome] })).sort((a, b) => b.total - a.total);
    this.topDPOYs = Object.keys(contagemDPOY).map(nome => ({ nome, total: contagemDPOY[nome] })).sort((a, b) => b.total - a.total);
  }

  getLogoDisplay(logoUrl: string | null | undefined): string | null {
    if (!logoUrl) return null;
    if (logoUrl.startsWith('{') || logoUrl.startsWith('[')) {
      try {
        const parsed = JSON.parse(logoUrl);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[parsed.length - 1].url;
        if (parsed.atual) return parsed.atual;
        if (parsed.historico && parsed.historico.length > 0) return parsed.historico[parsed.historico.length - 1].url;
        return null;
      } catch (e) {
        return logoUrl;
      }
    }
    return logoUrl;
  }

  getRivalFranquiaAtiva(): string | null {
    if (this.abaAtiva === 'geral') return null;
    const franquia = this.franquias.find(f => f.id === this.abaAtiva);
    if (!franquia || !franquia.logo_url) return null;
    if (franquia.logo_url.startsWith('{')) {
      try {
        const parsed = JSON.parse(franquia.logo_url);
        return parsed.rival_id || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  getRivalNome(): string | null {
    const rivalValor = this.getRivalFranquiaAtiva();
    if (!rivalValor) return null;
    const rival = this.franquias.find(f => f.id === rivalValor);
    return rival ? rival.nome : rivalValor; // Retorna o nome diretamente se não for um ID UUID
  }

  nbaTeamsList: string[] = [
    'Atlanta Hawks', 'Boston Celtics', 'Brooklyn Nets', 'Charlotte Hornets', 'Chicago Bulls', 'Cleveland Cavaliers', 'Dallas Mavericks', 'Denver Nuggets', 'Detroit Pistons', 'Golden State Warriors', 'Houston Rockets', 'Indiana Pacers', 'Los Angeles Clippers', 'Los Angeles Lakers', 'Memphis Grizzlies', 'Miami Heat', 'Milwaukee Bucks', 'Minnesota Timberwolves', 'New Orleans Pelicans', 'New York Knicks', 'Oklahoma City Thunder', 'Orlando Magic', 'Philadelphia 76ers', 'Phoenix Suns', 'Portland Trail Blazers', 'Sacramento Kings', 'San Antonio Spurs', 'Toronto Raptors', 'Utah Jazz', 'Washington Wizards', 'Seattle SuperSonics', 'New Jersey Nets', 'Vancouver Grizzlies', 'Charlotte Bobcats', 'Washington Bullets'
  ];

  getLogoTime(nomeTime: string | null | undefined, temporadaStr?: string): string | null {
    if (!nomeTime || nomeTime === '—' || nomeTime === '-') return null;
    const busca = nomeTime.toLowerCase().trim();
    if (!busca) return null;
    
    // 1. Tenta achar a logo customizada salva no banco
    const franquiaBanco = this.franquias.find(f => f.nome.toLowerCase().includes(busca) || busca.includes(f.nome.toLowerCase()));
    if (franquiaBanco && franquiaBanco.logo_url) {
      const urlRaw = franquiaBanco.logo_url;
      // Verifica se é JSON
      if (urlRaw.startsWith('{') || urlRaw.startsWith('[')) {
        try {
          const parsed = JSON.parse(urlRaw);
          let atual = parsed.atual || null;
          let historico: CustomLogoHistory[] = parsed.historico || [];
          
          if (Array.isArray(parsed)) {
            historico = parsed;
            atual = null;
          }

          if (temporadaStr) {
            const anoMatch = String(temporadaStr).match(/^(\d{4})/);
            if (anoMatch) {
              const anoConsulta = parseInt(anoMatch[1], 10);
              // Procura a logo histórica cujo ano esteja entre ano_inicio e ano_fim
              const logosValidas = historico.filter(h => 
                h.ano_inicio <= anoConsulta && 
                (h.ano_fim === undefined || h.ano_fim === null || h.ano_fim >= anoConsulta)
              );
              if (logosValidas.length > 0) {
                // Se houver múltiplas válidas (sobreposição), pega a com maior ano_inicio
                const logoCorreta = logosValidas.reduce((prev, curr) => (curr.ano_inicio > prev.ano_inicio ? curr : prev));
                return logoCorreta.url;
              }
            }
          }
          if (atual) return atual;
          if (historico.length > 0) return historico[historico.length - 1].url;
          return null;
        } catch (e) {
          return urlRaw; // Fallback se JSON for inválido
        }
      }
      return urlRaw; // Logo simples
    }

    // 2. Se a temporada for fornecida, busca a logo histórica correta para o ano
    if (temporadaStr) {
      // Temporadas normalmente são "1997-98", extraímos o 1997
      const anoMatch = String(temporadaStr).match(/^(\d{4})/);
      if (anoMatch) {
        const ano = parseInt(anoMatch[1], 10);
        const chaveHistorica = Object.keys(NBA_HISTORICAL_LOGOS).find(k => busca.includes(k) || k.includes(busca));
        if (chaveHistorica) {
          const logosRetros = NBA_HISTORICAL_LOGOS[chaveHistorica];
          const logoEncontrada = logosRetros.find(l => ano >= l.start && ano <= l.end);
          if (logoEncontrada) {
            return logoEncontrada.url;
          }
        }
      }
    }

    // 3. Se não achar histórica, usa as oficiais da ESPN (Atuais)
    const chaves = Object.keys(NBA_TEAMS_INFO).sort((a, b) => b.length - a.length);
    const chave = chaves.find(k => busca.includes(k) || k.includes(busca));
    if (chave) {
      const customLogo = NBA_TEAMS_INFO[chave].logoUrl;
      if (customLogo) return customLogo;
      return `https://a.espncdn.com/i/teamlogos/nba/500/${NBA_TEAMS_INFO[chave].abrev}.png`;
    }
    return null;
  }

  isMeuTimeCampeao(nomeTime: string | null | undefined): boolean {
    if (!nomeTime || nomeTime === '-' || nomeTime === '—') return false;
    const busca = nomeTime.toLowerCase().trim();
    return this.franquias.some(f => f.nome.toLowerCase().includes(busca) || busca.includes(f.nome.toLowerCase()));
  }

  getTextColorForBackground(hexColor: string): string {
    const hex = hexColor.replace('#', '');
    if (hex.length !== 6) return '#ffffff';
    const brilho = ((parseInt(hex.substring(0, 2), 16) * 299) + (parseInt(hex.substring(2, 4), 16) * 587) + (parseInt(hex.substring(4, 6), 16) * 114)) / 1000;
    return brilho > 150 ? '#000000' : '#ffffff';
  }

  getOvrClass(ovr: number | null | undefined): string {
    const ovrValido = this.sanitizarOvr(ovr);
    if (!ovrValido) return '';
    if (ovrValido >= 99) return 'tier-goat';
    if (ovrValido >= 97) return 'tier-dark-matter';
    if (ovrValido >= 95) return 'tier-mythic';
    if (ovrValido >= 90) return 'tier-legend';
    if (ovrValido >= 85) return 'tier-emerald';
    if (ovrValido >= 80) return 'tier-gold';
    if (ovrValido >= 70) return 'tier-silver';
    return 'tier-bronze';
  }

  getEstiloCardLegendario(ovr: number | null | undefined): Record<string, string> {
    const ovrValido = this.sanitizarOvr(ovr);
    if (!ovrValido || ovrValido < 90) return {};
    const franquiaAtual = this.franquias.find(f => f.id === this.abaAtiva);
    if (!franquiaAtual) return {};

    return {
      '--glow-color': franquiaAtual.cor_hex
    };
  }

  getEstiloOvrBadge(ovr: number | null | undefined): Record<string, string> {
    const ovrValido = this.sanitizarOvr(ovr);
    if (!ovrValido || ovrValido < 90) return {};
    const franquiaAtual = this.franquias.find(f => f.id === this.abaAtiva);
    if (!franquiaAtual) return {};

    const cor = franquiaAtual.cor_hex;
    const corContraste = this.getTextColorForBackground(cor);
    
    return {
      'background': `linear-gradient(135deg, ${cor}, rgba(0,0,0,0.6))`,
      'color': corContraste,
      'border': `1px solid ${cor}`,
      'box-shadow': `0 0 12px ${cor}80`,
      'text-shadow': `0 0 8px ${corContraste}80`
    };
  }

  getEstiloJogador(ovr: number | null | undefined): Record<string, string> {
    const ovrValido = this.sanitizarOvr(ovr);
    if (!ovrValido || ovrValido < 90) return {};
    const franquiaAtual = this.franquias.find(f => f.id === this.abaAtiva);
    if (!franquiaAtual) return {};

    const corPrimaria = franquiaAtual.cor_hex;
    const buscaNome = franquiaAtual.nome.toLowerCase();
    const chaveInfo = Object.keys(NBA_TEAMS_INFO).find(k => buscaNome.includes(k) || k.includes(buscaNome));
    const corSecundaria = chaveInfo ? NBA_TEAMS_INFO[chaveInfo].sec : '#888888'; 

    if (ovrValido >= 95) { 
      return { 'background-color': corPrimaria, 'color': this.getTextColorForBackground(corPrimaria), 'padding': '3px 10px', 'border-radius': '15px', 'box-shadow': `0 2px 4px ${corPrimaria}80` };
    } else if (ovrValido >= 90) {
      return { 'background-color': corSecundaria, 'color': this.getTextColorForBackground(corSecundaria), 'padding': '3px 10px', 'border-radius': '15px', 'box-shadow': `0 2px 4px ${corSecundaria}80` };
    }
    return {};
  }

  isCampanhaCampeao(resultado: string | null | undefined): boolean {
    if (!resultado) return false;
    const texto = resultado.toLowerCase();
    return texto.includes('campeão') || texto.includes('campeao') || texto.includes('campeões') || texto.includes('campeoes'); 
  }

  isCampanhaVice(resultado: string | null | undefined): boolean {
    if (!resultado) return false;
    return resultado.toLowerCase().includes('vice'); 
  }

  getPlayoffBadgeClass(resultado: string | null | undefined): string {
    if (!resultado || resultado.trim() === '' || resultado.trim() === '—') return 'po-none';
    if (this.isCampanhaCampeao(resultado)) return 'po-champion';
    if (this.isCampanhaVice(resultado)) return 'po-finals';
    const r = resultado.toLowerCase();
    if (r.includes('final de conf') || r.includes('finais de conf') || r.includes('ecf') || r.includes('wcf')) {
      return 'po-conf';
    }
    if (r.includes('lottery') || r.includes('loteria') || r.includes('fora') || r.includes('não') || r.includes('nao') || r.includes('play-in')) {
      return 'po-missed';
    }
    return 'po-playoffs';
  }

  getResumoFranquia(): { vitorias: number; derrotas: number; pct: string; titulos: number } {
    let vitorias = 0;
    let derrotas = 0;
    if (this.campanhasTime && this.campanhasTime.length > 0) {
      for (const camp of this.campanhasTime) {
        if (camp.recorde_wl) {
          const partes = camp.recorde_wl.split('-').map(p => parseInt(p.trim(), 10));
          if (partes.length >= 2 && !isNaN(partes[0]) && !isNaN(partes[1])) {
            vitorias += partes[0];
            derrotas += partes[1];
          }
        }
      }
    }
    const total = vitorias + derrotas;
    const pct = total > 0 ? ((vitorias / total) * 100).toFixed(1) + '%' : '—';
    return {
      vitorias,
      derrotas,
      pct,
      titulos: this.getArrayTitulos().length
    };
  }

  getCampanhasTimeFiltradas(): ICampanhaFranquia[] {
    if (!this.campanhasTime) return [];
    const termo = (this.filtroTemporadaTexto || '').trim().toLowerCase();
    if (!termo) return this.campanhasTime;
    return this.campanhasTime.filter(c => {
      const campos = [
        c.temporada,
        c.recorde_wl,
        c.resultado_playoffs,
        c.pg,
        c.sg,
        c.sf,
        c.pf,
        c.c,
        c.sexto_homem,
        c.draftado,
        c.observacoes
      ];
      return campos.some(val => val && String(val).toLowerCase().includes(termo));
    });
  }

  getFrqOvrTierClass(ovr: number | null | undefined): string {
    const val = this.sanitizarOvr(ovr);
    if (!val) return 'frq-ovr-none';
    if (val >= 95) return 'frq-ovr-legendary';
    if (val >= 90) return 'frq-ovr-purple';
    if (val >= 85) return 'frq-ovr-gold';
    if (val >= 80) return 'frq-ovr-silver';
    if (val >= 75) return 'frq-ovr-bronze';
    return 'frq-ovr-base';
  }

  private parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
    const clean = (hex || '').trim().replace('#', '');
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : { r, g, b };
    }
    if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : { r, g, b };
    }
    return null;
  }

  getCorCampeaoVisual(nomeTime: string | null | undefined): string {
    const baseHex = this.getCorTimaNBA(nomeTime) || '#eab308';
    const rgb = this.parseHexRgb(baseHex);
    if (!rgb) return '#eab308';

    // Pure black (ex: Brooklyn Nets #000000) gets crisp silver-white arena LED
    if (rgb.r < 12 && rgb.g < 12 && rgb.b < 12) {
      return '#e2e8f0';
    }

    // Ensure ultra-dark navies/purples/greens pop vividly on dark cards while keeping team hue
    const lum = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
    if (lum < 60) {
      const boost = Math.min(0.38, (68 - lum) / 140);
      const nr = Math.round(rgb.r + (255 - rgb.r) * boost);
      const ng = Math.round(rgb.g + (255 - rgb.g) * boost);
      const nb = Math.round(rgb.b + (255 - rgb.b) * boost);
      return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
    }

    return baseHex;
  }

  getCorCampeaoRgb(nomeTime: string | null | undefined): string {
    const visualHex = this.getCorCampeaoVisual(nomeTime);
    const rgb = this.parseHexRgb(visualHex);
    if (!rgb) return '234, 179, 8';
    return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  }

  getLogoMaskCss(nomeTime: string | null | undefined, temporada?: string): string | null {
    const url = this.getLogoTime(nomeTime || '', temporada);
    return url ? `url("${url}")` : null;
  }

  alternarCoroaCampanha(): void {
    if (this.isCampanhaCampeao(this.novaCampanha.resultado_playoffs)) {
      this.novaCampanha.resultado_playoffs = '';
    } else {
      this.novaCampanha.resultado_playoffs = 'Campeão da NBA!';
    }
  }

  getFrqRoleClass(status: StatusElenco | string | null | undefined): string {
    const legacy = this.getStatusBadgeClass((status as StatusElenco) || 'nenhum');
    if (legacy === 'status-principal') return 'frq-role-1';
    if (legacy === 'status-secundario') return 'frq-role-2';
    if (legacy === 'status-terciario') return 'frq-role-3';
    return 'frq-role-none';
  }

  getRecordeIcon(catId: string): string {
    switch (catId) {
      case 'pontos': return 'fa-fire';
      case 'rebotes': return 'fa-magnet';
      case 'assistencias': return 'fa-share';
      case 'roubos': return 'fa-bolt';
      case 'tocos': return 'fa-hand-paper';
      case 'bolas3': return 'fa-bullseye';
      default: return 'fa-star';
    }
  }

  getRecordeUnidade(catId: string): string {
    switch (catId) {
      case 'pontos': return 'PTS';
      case 'rebotes': return 'REB';
      case 'assistencias': return 'AST';
      case 'roubos': return 'STL';
      case 'tocos': return 'BLK';
      case 'bolas3': return '3PM';
      default: return 'REC';
    }
  }
  
  getArrayTitulos(): any[] {
    if (!this.campanhasTime) return [];
    return this.campanhasTime.filter(camp => this.isCampanhaCampeao(camp.resultado_playoffs));
  }

  getArrayVices(): any[] {
    if (!this.campanhasTime) return [];
    return this.campanhasTime.filter(camp => this.isCampanhaVice(camp.resultado_playoffs));
  }

  getArrayExecutivos(): any[] {
    const timeAtivo = this.getNomeAbaAtiva();
    if (!this.temporadas || !timeAtivo) return [];
    return this.temporadas.filter(temp => {
      if (!temp.executivo_do_ano_time) return false;
      return temp.executivo_do_ano_time.trim().toLowerCase() === timeAtivo.trim().toLowerCase();
    });
  }

  async carregarLembrancas() {
    if (this.ligaId) {
      const dadosBrutos = await this.supabaseService.getLembrancasPorLiga(this.ligaId);
      this.lembrancas = dadosBrutos.sort((a, b) => {
        const anoA = parseInt(a.data_evento.match(/\d{4}/)?.[0] || '0', 10);
        const anoB = parseInt(b.data_evento.match(/\d{4}/)?.[0] || '0', 10);
        if (anoA !== anoB) return anoA - anoB; 
        return a.data_evento.localeCompare(b.data_evento);
      });
      this.cdr.detectChanges();
    }
  }

  processarImagemLembranca(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.novaLembranca.imagem_url = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  removerImagemSelecionada() {
    this.novaLembranca.imagem_url = '';
  }

  montarDadosIA(temp: any, index: number) {
    const campeao = temp.campeao_nba || 'Time Desconhecido';
    const mvp = temp.mvp || 'Jogador Desconhecido';
    
    // Check for dynasty (won previous year too)
    const prevTemp = this.temporadas[index + 1]; // because ordered DESC
    const isDinastia = prevTemp && prevTemp.campeao_nba === campeao;
    const isThreePeat = isDinastia && this.temporadas[index + 2] && this.temporadas[index + 2].campeao_nba === campeao;
    
    let titulo = '';
    let descricao = '';
    let prompt = `Award-winning sports photography, NBA finals celebration, basketball player from ${campeao} lifting trophy, highly detailed faces, photorealistic, 8k resolution, shot on 85mm lens, dramatic lighting, masterpiece`;

    if (isThreePeat) {
      titulo = `🏆 THREE-PEAT! A DINASTIA DO ${campeao.toUpperCase()}!`;
      descricao = `Histórico! O ${campeao} vence o terceiro título consecutivo na temporada ${temp.temporada}. ${mvp} cimenta o seu legado como MVP das finais numa corrida implacável ao Olimpo do basquetebol!`;
      prompt += `, three-peat dynasty, holding 3 trophies, highly detailed, dramatic stadium lighting, hyperrealistic`;
    } else if (isDinastia) {
      titulo = `BACK-TO-BACK! O ${campeao.toUpperCase()} REPETE O FEITO!`;
      descricao = `Não foi sorte! O ${campeao} conquista o bicampeonato em ${temp.temporada}. Comandados por ${mvp}, a equipa mostrou que é a força dominante na liga nesta era.`;
      prompt += `, back to back champions, holding 2 trophies, highly detailed, dramatic stadium lighting, hyperrealistic`;
    } else {
      // Look for rivalry
      const prevPrevTemp = this.temporadas[index + 2];
      const isRevenge = prevTemp && prevTemp.campeao_nba !== campeao && prevPrevTemp && prevPrevTemp.campeao_nba === campeao;
      
      if (isRevenge) {
        titulo = `A VINGANÇA! ${campeao.toUpperCase()} RECUPERA O TRONO!`;
        descricao = `O título volta para casa! Após tropeçar no ano passado, o ${campeao} vence em ${temp.temporada} e prova que a sua janela de título ainda está aberta. ${mvp} foi o MVP indiscutível.`;
        prompt += `, intense emotional celebration, redemption, highly detailed, dramatic stadium lighting, photorealistic`;
      } else {
        titulo = `${campeao.toUpperCase()} É O GRANDE CAMPEÃO DE ${temp.temporada}!`;
        descricao = `Uma campanha mágica culminou no troféu Larry O'Brien para o ${campeao}. A estrela ${mvp} brilhou nos momentos decisivos e levou o prémio de MVP para casa, marcando esta geração.`;
        prompt += `, highly detailed, dramatic stadium lighting, photorealistic, confetti falling`;
      }
    }
    
    return { titulo, descricao, prompt };
  }

  sugerirNoticiaIA(temporadaId: string) {
    if (!temporadaId) {
      alert('Selecione uma temporada para gerar a notícia.');
      return;
    }
    const tempIndex = this.temporadas.findIndex(t => t.id === temporadaId);
    if (tempIndex === -1) return;
    
    const temp = this.temporadas[tempIndex];
    const { titulo, descricao, prompt } = this.montarDadosIA(temp, tempIndex);
    
    this.novaLembranca.data_evento = `Finais de ${temp.temporada}`;
    this.novaLembranca.titulo = titulo;
    this.novaLembranca.descricao = descricao;
    this.novaLembranca.imagem_url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=400&nologo=true&model=flux&seed=${Math.floor(Math.random() * 1000)}`;
  }

  async gerarLinhaDoTempoGlobal() {
    if (!this.temporadas || this.temporadas.length === 0) {
      alert('Não há temporadas cadastradas na História Geral.');
      return;
    }
    const confirmacao = confirm('Deseja auto-gerar memórias para TODOS os anos sem registro? (Imagens e notícias feitas por IA). Isto pode levar alguns segundos.');
    if (!confirmacao) return;

    this.salvandoLembranca = true;

    try {
      // Find seasons that don't have a matching memory
      const temporadasSemLembranca = this.temporadas.filter(t => 
        !this.lembrancas.some(l => l.data_evento?.includes(t.temporada))
      );

      if (temporadasSemLembranca.length === 0) {
        alert('Todas as temporadas já possuem uma memória gerada na Linha do Tempo!');
        this.salvandoLembranca = false;
        return;
      }

      for (let i = 0; i < temporadasSemLembranca.length; i++) {
        const temp = temporadasSemLembranca[i];
        // Encontrar o index real na lista principal
        const realIndex = this.temporadas.findIndex(t => t.id === temp.id);
        const { titulo, descricao, prompt } = this.montarDadosIA(temp, realIndex);
        
        await this.supabaseService.salvarLembranca({
          liga_id: this.ligaId,
          data_evento: `Finais de ${temp.temporada}`,
          titulo,
          descricao,
          imagem_url: `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=400&nologo=true&model=flux&seed=${Math.floor(Math.random() * 1000)}`
        });
      }
      
      await this.carregarLembrancas();
      alert(`Foram geradas ${temporadasSemLembranca.length} novas memórias de forma automática!`);
    } catch (err) {
      console.error(err);
      alert('Ocorreu um erro ao gerar a linha do tempo.');
    } finally {
      this.salvandoLembranca = false;
    }
  }

  abrirFormularioNovaLembranca() {
    this.editandoIdLembranca = null;
    this.novaLembranca = { data_evento: '', titulo: '', descricao: '', imagem_url: '' };
    this.mostrarFormularioLembranca = !this.mostrarFormularioLembranca;
  }

  editarLembranca(memory: any) {
    this.editandoIdLembranca = memory.id;
    this.novaLembranca = { ...memory };
    
    // Parse Trade Tree se aplicável
    try {
      if (this.novaLembranca.descricao && this.novaLembranca.descricao.includes('{"_isTradeTree":true')) {
        const tradeData = JSON.parse(this.novaLembranca.descricao);
        this.novaLembranca.isTrade = true;
        this.novaLembranca.tradeTimeA = tradeData.timeA || '';
        this.novaLembranca.tradeJogadoresA = tradeData.jogadoresA ? tradeData.jogadoresA.join(', ') : '';
        this.novaLembranca.tradeTimeB = tradeData.timeB || '';
        this.novaLembranca.tradeJogadoresB = tradeData.jogadoresB ? tradeData.jogadoresB.join(', ') : '';
      } else {
        this.novaLembranca.isTrade = false;
      }
    } catch(e) {
      this.novaLembranca.isTrade = false;
    }

    this.mostrarFormularioLembranca = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicaoLembranca() {
    this.editandoIdLembranca = null;
    this.novaLembranca = { data_evento: '', titulo: '', descricao: '', imagem_url: '' };
    this.mostrarFormularioLembranca = false;
  }

  inserirMarkdown(tipo: string) {
    const textarea = document.getElementById('descricaoLembranca') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = this.novaLembranca.descricao || '';
    let textBefore = text.substring(0, start);
    let textSelected = text.substring(start, end);
    let textAfter = text.substring(end, text.length);

    let insercao = '';

    if (tipo === 'bold') {
      if (!textSelected) textSelected = 'Texto em negrito';
      insercao = `**${textSelected}**`;
    } else if (tipo === 'ul') {
      if (!textSelected) textSelected = 'Item da lista';
      // Adicionar nova linha se nao estiver no comeco da linha
      const isNewLine = start === 0 || textBefore.endsWith('\n');
      insercao = `${isNewLine ? '' : '\n'}- ${textSelected}\n`;
    }

    this.novaLembranca.descricao = textBefore + insercao + textAfter;

    // Foca novamente e seleciona o texto inserido
    setTimeout(() => {
      textarea.focus();
      const offset = tipo === 'ul' ? (start === 0 || textBefore.endsWith('\n') ? 2 : 3) : 2;
      textarea.setSelectionRange(start + offset, start + offset + textSelected.length);
    }, 0);
  }

  getDescricaoHtml(texto: string) {
    if (!texto) return '';
    return marked.parse(texto) as string;
  }

  isTradeTree(descricao: string): boolean {
    return !!descricao && descricao.includes('{"_isTradeTree":true');
  }

  parseTradeTree(descricao: string): any {
    try {
      return JSON.parse(descricao);
    } catch(e) {
      return null;
    }
  }

  async adicionarLembranca() {
    if (!this.novaLembranca.titulo || !this.novaLembranca.data_evento) {
      alert('Preencha os dados obrigatórios!');
      return;
    }
    
    // Serializar Árvore de Trocas
    if (this.novaLembranca.isTrade) {
      const tradeData = {
        _isTradeTree: true,
        timeA: this.novaLembranca.tradeTimeA || '',
        jogadoresA: (this.novaLembranca.tradeJogadoresA || '').split(',').map((s: string) => s.trim()).filter((s: string) => s),
        timeB: this.novaLembranca.tradeTimeB || '',
        jogadoresB: (this.novaLembranca.tradeJogadoresB || '').split(',').map((s: string) => s.trim()).filter((s: string) => s)
      };
      this.novaLembranca.descricao = JSON.stringify(tradeData);
    }
    
    this.salvandoLembranca = true;
    try {
      const dadosParaSalvar = { 
        data_evento: this.novaLembranca.data_evento,
        titulo: this.novaLembranca.titulo,
        descricao: this.novaLembranca.descricao,
        imagem_url: this.novaLembranca.imagem_url,
        liga_id: this.ligaId 
      };

      if (this.editandoIdLembranca) {
        await this.supabaseService.atualizarLembranca(this.editandoIdLembranca, dadosParaSalvar);
      } else {
        await this.supabaseService.salvarLembranca(dadosParaSalvar);
      }

      this.cancelarEdicaoLembranca();
      await this.carregarLembrancas();
    } catch (err) {
      console.error('Erro ao salvar lembrança:', err);
      alert('Erro ao salvar. A imagem pode ser pesada demais, tente comprimir um pouco!');
    } finally {
      this.salvandoLembranca = false;
      this.cdr.detectChanges();
    }
  }

  async excluirLembranca(id: string) {
    if(confirm('Tem certeza que deseja apagar esse momento histórico?')) {
      try {
        await this.supabaseService.deletarLembranca(id);
        await this.carregarLembrancas();
      } catch (error) {
        alert('Erro ao excluir.');
      }
    }
  }

  toggleVerMais(categoria: 'campeoes' | 'mvps' | 'dpoys') {
    this.expandido[categoria] = !this.expandido[categoria];
  }

  abrirModalRankings() { this.mostrarModalRankings = true; }
  fecharModalRankings() {
    this.mostrarModalRankings = false;
    this.expandido = { campeoes: false, mvps: false, dpoys: false };
  }

  getStatusElencoLabel(status?: string): string {
    if (status === 'principal') return 'Principal';
    if (status === 'secundario') return 'Secundário';
    if (status === 'nenhum') return 'Nenhum / Sem Status';
    return 'Terciário';
  }

  getStatusBadgeClass(status?: string): string {
    if (status === 'principal') return 'status-principal';
    if (status === 'secundario') return 'status-secundario';
    if (status === 'nenhum') return 'status-nenhum';
    return 'status-terciario';
  }

  getStatusShort(status?: string): string {
    if (status === 'principal') return 'P';
    if (status === 'secundario') return 'S';
    if (status === 'nenhum') return '—';
    return 'T';
  }

  trackByCampo(index: number, item: { key: string }): string {
    return item.key;
  }

  trackById(index: number, item: any): any {
    return item.id || index;
  }

  toggleTema(): void {
    this.temaEscuro = !this.temaEscuro;
    document.documentElement.setAttribute('data-theme', this.temaEscuro ? 'dark' : 'light');
    localStorage.setItem('tema', this.temaEscuro ? 'dark' : 'light');
    if (this.abaAtiva !== 'geral' && this.abaAtiva !== 'lembrancas' && this.abaAtiva !== 'rankings') {
      setTimeout(() => this.renderDynastyChart(), 50);
    }
  }

  getCorTimaNBA(nomeTime: string | null | undefined): string | null {
    if (!nomeTime || nomeTime === '—' || nomeTime === '-') return null;
    const franquia = this.getCorFranquia(nomeTime);
    if (franquia) return franquia;
    const busca = nomeTime.toLowerCase().trim();
    const chavesInfo = Object.keys(NBA_TEAMS_INFO).sort((a, b) => b.length - a.length);
    const chaveInfo = chavesInfo.find(k => busca.includes(k) || k.includes(busca));
    if (chaveInfo && NBA_TEAMS_INFO[chaveInfo].prim) {
      return NBA_TEAMS_INFO[chaveInfo].prim!;
    }

    const mapaCoresprimarias: { [key: string]: string } = {
      'seattle supersonics': '#00653A', 'supersonics': '#00653A', 'sonics': '#00653A',
      'new jersey nets': '#002B5C', 'new jersey': '#002B5C',
      'charlotte bobcats': '#002B5C', 'bobcats': '#002B5C',
      'vancouver grizzlies': '#00B2A9', 'vancouver': '#00B2A9',
      'washington bullets': '#002B5C', 'bullets': '#002B5C',
      'lakers': '#552583', 'los angeles lakers': '#552583',
      'celtics': '#007A33', 'boston celtics': '#007A33',
      'warriors': '#1D428A', 'golden state warriors': '#1D428A',
      'bulls': '#CE1141', 'chicago bulls': '#CE1141',
      'spurs': '#C4CED4', 'san antonio spurs': '#C4CED4',
      'heat': '#98002E', 'miami heat': '#98002E',
      'cavaliers': '#860038', 'cleveland cavaliers': '#860038', 'cavs': '#860038',
      'pistons': '#C8102E', 'detroit pistons': '#C8102E',
      'rockets': '#CE1141', 'houston rockets': '#CE1141',
      'mavericks': '#00538C', 'dallas mavericks': '#00538C', 'mavs': '#00538C',
      'nuggets': '#0E2240', 'denver nuggets': '#0E2240',
      'bucks': '#00471B', 'milwaukee bucks': '#00471B',
      'suns': '#1D1160', 'phoenix suns': '#1D1160',
      'knicks': '#006BB6', 'new york knicks': '#006BB6',
      'sixers': '#006BB6', '76ers': '#006BB6', 'philadelphia 76ers': '#006BB6',
      'raptors': '#CE1141', 'toronto raptors': '#CE1141',
      'jazz': '#002B5C', 'utah jazz': '#002B5C',
      'thunder': '#007AC1', 'oklahoma city thunder': '#007AC1',
      'clippers': '#C8102E', 'la clippers': '#C8102E',
      'hawks': '#E03A3E', 'atlanta hawks': '#E03A3E',
      'nets': '#000000', 'brooklyn nets': '#000000',
      'hornets': '#1D1160', 'charlotte hornets': '#1D1160',
      'grizzlies': '#5D76A9', 'memphis grizzlies': '#5D76A9',
      'timberwolves': '#0C2340', 'minnesota timberwolves': '#0C2340',
      'pelicans': '#0C2340', 'new orleans pelicans': '#0C2340',
      'magic': '#0077C0', 'orlando magic': '#0077C0',
      'blazers': '#E03A3E', 'portland trail blazers': '#E03A3E',
      'kings': '#5A2D81', 'sacramento kings': '#5A2D81',
      'pacers': '#002D62', 'indiana pacers': '#002D62',
      'wizards': '#002B5C', 'washington wizards': '#002B5C',
    };
    const chavesMapa = Object.keys(mapaCoresprimarias).sort((a, b) => b.length - a.length);
    const chave = chavesMapa.find(k => busca.includes(k) || k.includes(busca));
    return chave ? mapaCoresprimarias[chave] : null;
  }

  processarLogoTime(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.novaFranquia.logo_url = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  removerLogoTime() {
    this.novaFranquia.logo_url = null;
  }

  
  calcularProximoAnoTemporada(ultimaTemporada: string | undefined): string {
    if (!ultimaTemporada) return '';
    const matchIfen = ultimaTemporada.match(/^(\d{4})-(\d{2})$/);
    if (matchIfen) {
      const anoInicio = parseInt(matchIfen[1], 10);
      const nextAnoInicio = anoInicio + 1;
      const nextAnoFimStr = String(nextAnoInicio + 1).slice(-2);
      return `${nextAnoInicio}-${nextAnoFimStr}`;
    }
    const matchSimples = ultimaTemporada.match(/^(\d{4})$/);
    if (matchSimples) {
      const ano = parseInt(matchSimples[1], 10);
      return `${ano + 1}`;
    }
    const matchBarra = ultimaTemporada.match(/^(\d{2})\/(\d{2})$/);
    if (matchBarra) {
      const anoInicio = parseInt(matchBarra[1], 10);
      const nextAnoInicio = anoInicio + 1;
      const nextAnoFimStr = String(nextAnoInicio + 1).slice(-2);
      return `${String(nextAnoInicio).slice(-2)}/${nextAnoFimStr}`;
    }
    return '';
  }

  abrirFormularioTemporadaGeral(): void {
    if (this.mostrarFormulario && !this.editandoIdGeral) {
      this.mostrarFormulario = false;
      return;
    }
    this.editandoIdGeral = null;
    this.novaTemporada = this.getTemporadaInicial();
    
    if (this.temporadas && this.temporadas.length > 0) {
      const ultima = this.temporadas[0];
      this.novaTemporada.temporada = this.calcularProximoAnoTemporada(ultima.temporada);
    }
    
    this.mostrarFormulario = true;
  }

  abrirFormularioNovaCampanhaTime(): void {
  // Toggle: se já está aberto em modo "novo", fecha
  if (this.mostrarFormularioTime && !this.editandoIdTime) {
    this.mostrarFormularioTime = false;
    return;
  }

  // Herda o elenco da campanha mais recente (índice 0 = mais recente por ORDER DESC)
  if (this.campanhasTime && this.campanhasTime.length > 0) {
    const ultima = this.normalizarCampanhaCarregada(this.campanhasTime[0]);

    this.novaCampanha = {
      ...this.getCampanhaInicial(),
      // ── Resultados zerados (o usuário vai preencher) ──
      temporada:          this.calcularProximoAnoTemporada(ultima.temporada),
      recorde_wl:         '',
      rank_conferencia:   null,
      resultado_playoffs: '',
      observacoes:        '',
      draftado:           '',
      draftado_ovr:       null,
      draftado_status:    'terciario',

      // ── Elenco herdado da última temporada ──
      pg:              ultima.pg           ?? '',
      pg_ovr:          (ultima.pg_ovr !== null && ultima.pg_ovr !== undefined) ? ultima.pg_ovr - (ultima.pg_lesao ?? 0) : null,
      pg_status:       ultima.pg_status,
      pg_lesao:        null,

      sg:              ultima.sg           ?? '',
      sg_ovr:          (ultima.sg_ovr !== null && ultima.sg_ovr !== undefined) ? ultima.sg_ovr - (ultima.sg_lesao ?? 0) : null,
      sg_status:       ultima.sg_status,
      sg_lesao:        null,

      sf:              ultima.sf           ?? '',
      sf_ovr:          (ultima.sf_ovr !== null && ultima.sf_ovr !== undefined) ? ultima.sf_ovr - (ultima.sf_lesao ?? 0) : null,
      sf_status:       ultima.sf_status,
      sf_lesao:        null,

      pf:              ultima.pf           ?? '',
      pf_ovr:          (ultima.pf_ovr !== null && ultima.pf_ovr !== undefined) ? ultima.pf_ovr - (ultima.pf_lesao ?? 0) : null,
      pf_status:       ultima.pf_status,
      pf_lesao:        null,

      c:               ultima.c            ?? '',
      c_ovr:           (ultima.c_ovr !== null && ultima.c_ovr !== undefined) ? ultima.c_ovr - (ultima.c_lesao ?? 0) : null,
      c_status:        ultima.c_status,
      c_lesao:         null,

      sexto_homem:     ultima.sexto_homem  ?? '',
      sexto_homem_ovr: (ultima.sexto_homem_ovr !== null && ultima.sexto_homem_ovr !== undefined) ? ultima.sexto_homem_ovr - (ultima.sexto_homem_lesao ?? 0) : null,
      sexto_homem_status: ultima.sexto_homem_status,
      sexto_homem_lesao: null,
      
      draftado_lesao:  null,
    };
  } else {
    // Sem histórico: abre em branco
    this.novaCampanha = this.getCampanhaInicial();
  }

  this.isLesionado = {};
  this.descLesao = {};
  this.editandoIdTime = null;
  this.mostrarFormularioTime = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ── Configurações da Liga ──────────────────────────────────

abrirModalConfiguracoes(): void {
  this.franquiaEditandoId = null;
  this.franquiaEditandoForm = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null, historico_logos: [], rival_id: null };
  this.mostrarModalConfiguracoes = true;
}

fecharModalConfiguracoes(): void {
  this.mostrarModalConfiguracoes = false;
  this.franquiaEditandoId = null;
  this.franquiaEditandoForm = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null, historico_logos: [], rival_id: null };
}

selecionarFranquiaParaEditar(franquia: any): void {
  this.franquiaEditandoId = franquia.id;
  let atualUrl = franquia.logo_url;
  let parsedHistory: CustomLogoHistory[] = [];
  let parsedRival: string | null = null;
  
  if (atualUrl && (atualUrl.startsWith('{') || atualUrl.startsWith('['))) {
    try {
      const parsed = JSON.parse(atualUrl);
      if (Array.isArray(parsed)) {
        parsedHistory = parsed;
        atualUrl = null;
      } else {
        atualUrl = parsed.atual || null;
        parsedHistory = parsed.historico || [];
        parsedRival = parsed.rival_id || null;
      }
    } catch (e) {
      // ignore parse error
    }
  }

  this.franquiaEditandoForm = {
    nome: franquia.nome,
    corHex: franquia.cor_hex || '#552583',
    corSecundaria: franquia.cor_secundaria || '#000000',
    logo_url: atualUrl,
    historico_logos: parsedHistory,
    rival_id: parsedRival
  };
}

processarLogoEdicaoFranquia(event: any): void {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e: any) => {
    this.franquiaEditandoForm.logo_url = e.target.result;
    this.cdr.detectChanges();
  };
  reader.readAsDataURL(file);
}

removerLogoEdicaoFranquia(): void {
  this.franquiaEditandoForm.logo_url = null;
}

// Histórico de logos (novos métodos)
novaLogoAno = '';
novaLogoAnoFim = '';
processarNovaLogoHistorica(event: any): void {
  if (!this.novaLogoAno || isNaN(Number(this.novaLogoAno))) {
    alert('Por favor, informe o ano de início antes de selecionar a imagem.');
    return;
  }
  if (!this.novaLogoAnoFim || isNaN(Number(this.novaLogoAnoFim))) {
    alert('Por favor, informe o ano de fim antes de selecionar a imagem.');
    return;
  }
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e: any) => {
    this.franquiaEditandoForm.historico_logos.push({
      ano_inicio: Number(this.novaLogoAno),
      ano_fim: Number(this.novaLogoAnoFim),
      url: e.target.result
    });
    this.novaLogoAno = '';
    this.novaLogoAnoFim = '';
    this.cdr.detectChanges();
  };
  reader.readAsDataURL(file);
}

removerLogoHistorica(index: number): void {
  this.franquiaEditandoForm.historico_logos.splice(index, 1);
}

async salvarEdicaoFranquia(): Promise<void> {
  if (!this.franquiaEditandoId) return;
  if (!this.franquiaEditandoForm.nome?.trim()) {
    alert('O nome do time é obrigatório.');
    return;
  }

  this.salvandoEdicaoFranquia = true;
  try {
    let finalLogoUrl = this.franquiaEditandoForm.logo_url;
    
    // Sempre salva como JSON se houver histórico de logos ou um rival definido
    if ((this.franquiaEditandoForm.historico_logos && this.franquiaEditandoForm.historico_logos.length > 0) || this.franquiaEditandoForm.rival_id) {
      if (this.franquiaEditandoForm.historico_logos) {
        this.franquiaEditandoForm.historico_logos.sort((a, b) => a.ano_inicio - b.ano_inicio);
      }
      finalLogoUrl = JSON.stringify({
        atual: this.franquiaEditandoForm.logo_url,
        historico: this.franquiaEditandoForm.historico_logos || [],
        rival_id: this.franquiaEditandoForm.rival_id || null
      });
    }

    const payload = {
      nome:     this.franquiaEditandoForm.nome.trim(),
      cor_hex:  this.franquiaEditandoForm.corHex,
      cor_secundaria: this.franquiaEditandoForm.corSecundaria,
      logo_url: finalLogoUrl,
    };

    await this.supabaseService.atualizarFranquia(this.franquiaEditandoId, payload);

    // Atualiza localmente para refletir na UI instantaneamente
    const idx = this.franquias.findIndex(f => f.id === this.franquiaEditandoId);
    if (idx !== -1) {
      this.franquias[idx] = { ...this.franquias[idx], ...payload };
      this.franquias = [...this.franquias]; // força detecção de mudança
    }

    this.franquiaEditandoId = null;
    this.franquiaEditandoForm = { nome: '', corHex: '#552583', corSecundaria: '#000000', logo_url: null, historico_logos: [], rival_id: null };
    this.cdr.detectChanges();
  } catch (error) {
    console.error('Erro ao atualizar franquia:', error);
    alert('Não foi possível salvar as alterações. Tente novamente.');
  } finally {
    this.salvandoEdicaoFranquia = false;
    this.cdr.detectChanges();
  }
}

// ====================================================
// MÉTODOS DA TRINDADE DA IMERSÃO (RECORDES E TV)
// ====================================================

abrirModalRecorde(id: string, titulo: string) {
  const existing = this.recordesSalvos[id];
  this.recordeEdicao = {
    id,
    jogador: existing ? existing.jogador : '',
    valor: existing ? existing.valor : 0,
    data: existing ? existing.data : '',
    adversario: existing ? existing.adversario : ''
  };
  this.mostrarModalRecorde = true;
}

async salvarRecorde() {
  if (!this.ligaId) return;
  const idCat = this.recordeEdicao.id;
  const existingId = this.recordesSalvos[idCat] ? this.recordesSalvos[idCat].dbId : null;
  
  const recordeData = {
    _isSingleGameRecord: true,
    _team: this.getNomeAbaAtiva(),
    categoria: idCat,
    jogador: this.recordeEdicao.jogador,
    valor: this.recordeEdicao.valor,
    data: this.recordeEdicao.data,
    adversario: this.recordeEdicao.adversario
  };

  this.salvandoLembranca = true;
  try {
    if (existingId) {
      // Atualiza
      await this.supabaseService.supabase.from('lembrancas_liga').update({
        descricao: JSON.stringify(recordeData),
        titulo: `Recorde de ${idCat} da Franquia`,
        data_evento: this.recordeEdicao.data
      }).eq('id', existingId);
    } else {
      // Insere
      await this.supabaseService.salvarLembranca({
        liga_id: this.ligaId,
        data_evento: this.recordeEdicao.data,
        titulo: `Recorde de ${idCat} da Franquia`,
        descricao: JSON.stringify(recordeData),
        imagem_url: ''
      });
    }
    
    // Atualiza cache local
    await this.carregarTrindadeDaImersao(this.getNomeAbaAtiva());
    this.mostrarModalRecorde = false;
  } catch(e) {
    console.error(e);
    alert('Erro ao salvar recorde');
  } finally {
    this.salvandoLembranca = false;
    this.cdr.detectChanges();
  }
}

ligarTVDebate() {
  this.tvTemporadaAno = '';
  this.tvScript = '';
  this.mostrarModalTV = true;
}

fecharTV() {
  this.mostrarModalTV = false;
  this.tvScript = '';
  this.gerandoTV = false;
}

async iniciarDebateTV() {
    if (!this.tvTemporadaAno) return;
    this.gerandoTV = true;
    this.tvScript = '';
    this.cdr.detectChanges();
    
    const franquia = this.getNomeAbaAtiva();
    const tempAtual = this.campanhasTime.find(c => c.temporada === this.tvTemporadaAno);
    const tempGlobal = this.temporadas.find(c => c.temporada === this.tvTemporadaAno);
    
    const campeao = tempGlobal ? tempGlobal.campeao_nba : 'Desconhecido';
    const fmvp = tempGlobal ? tempGlobal.finals_mvp : 'Nenhum';
    const resultadoTime = tempAtual ? tempAtual.resultado_playoffs : 'Fora dos Playoffs';
    
    // 1. Histórico Anteriores
    let historicoTexto = "";
    const anoAtualStr = String(this.tvTemporadaAno).match(/\d{4}$/) ? String(this.tvTemporadaAno).match(/\d{4}$/)![0] : this.tvTemporadaAno;
    const anoAtualNum = parseInt(anoAtualStr, 10);
    
    const campanhasAnteriores = this.campanhasTime.filter(c => {
      const cAno = String(c.temporada).match(/\d{4}$/) ? String(c.temporada).match(/\d{4}$/)![0] : c.temporada;
      return parseInt(cAno, 10) < anoAtualNum;
    }).sort((a,b) => {
      const anoA = parseInt(String(a.temporada).match(/\d{4}$/) ? String(a.temporada).match(/\d{4}$/)![0] : a.temporada, 10);
      const anoB = parseInt(String(b.temporada).match(/\d{4}$/) ? String(b.temporada).match(/\d{4}$/)![0] : b.temporada, 10);
      return anoA - anoB;
    });

    if (campanhasAnteriores.length > 0) {
      historicoTexto = campanhasAnteriores.map(c => `Ano ${c.temporada}: V-D ${c.recorde_wl}, Resultado: ${c.resultado_playoffs}`).join('; ');
    } else {
      historicoTexto = "Sem dados anteriores.";
    }

    // Comparação com a temporada passada
    let mudancasTexto = "";
    if (campanhasAnteriores.length > 0 && tempAtual) {
      const tempPassada = campanhasAnteriores[campanhasAnteriores.length - 1]; // Última temporada
      const posicoes = ['pg', 'sg', 'sf', 'pf', 'c'];
      const mudancas: string[] = [];
      posicoes.forEach(pos => {
        const antigo = (tempPassada as any)[pos];
        const novo = (tempAtual as any)[pos];
        if (antigo && novo && antigo !== novo) {
          mudancas.push(`Na posição ${pos.toUpperCase()}, saiu ${antigo} e entrou ${novo}.`);
        }
      });
      if (mudancas.length > 0) {
        mudancasTexto = mudancas.join(' ');
      } else {
        mudancasTexto = "O time titular não teve mudanças relevantes em relação ao ano passado.";
      }
    }

    // 2. Lesões na Época (Lidas direto da tabela do ano)
    let lesoesTexto = "";
    if (tempAtual) {
      const posicoes = ['pg', 'sg', 'sf', 'pf', 'c', 'sexto_homem', 'draftado'];
      const lesoesReais: string[] = [];
      posicoes.forEach(pos => {
        const drop = (tempAtual as any)[`${pos}_lesao`];
        const nome = (tempAtual as any)[pos];
        const desc = (tempAtual as any)[`${pos}_lesao_desc`];
        if (drop && nome) {
          lesoesReais.push(`${nome} se machucou (${desc || 'lesão grave'}), sofrendo uma queda drástica de ${drop} no OVR, destruindo a química do time.`);
        }
      });
      if (lesoesReais.length > 0) {
        lesoesTexto = lesoesReais.join(' | ');
      }
    }

    // 3. Memória do Programa Anterior
    let memoriaAnteriorTexto = "";
    if (campanhasAnteriores.length > 0 && this.lembrancas) {
      const anoPassado = campanhasAnteriores[campanhasAnteriores.length - 1].temporada;
      const debateAntigo = this.lembrancas.find(l => l.data_evento === anoPassado && l.titulo === 'Inside the NBA Debate');
      if (debateAntigo && debateAntigo.descricao) {
        memoriaAnteriorTexto = debateAntigo.descricao;
      }
    }

    const prompt = `Simule um debate esportivo AO VIVO do "Inside the NBA" da TNT. 
O ano do debate é ${this.tvTemporadaAno}. Você DEVE encarnar a personalidade de Ernie Johnson, Charles Barkley (Chuck), Shaquille O'Neal (Shaq) e Kenny "The Jet" Smith.

Assunto Principal: A situação do time ${franquia} na temporada ${this.tvTemporadaAno}.
Resultado final do time neste ano: ${resultadoTime}.
O Campeão da NBA daquele ano foi o ${campeao} com o MVP das finais ${fmvp}.

[CONTEXTO HISTÓRICO DO TIME ANTES DESTE ANO (Use para fundamentar as críticas ou elogios)]:
${historicoTexto}

[MUDANÇAS NO ELENCO EM RELAÇÃO AO ANO PASSADO]:
${mudancasTexto}

[NOTÍCIAS DE LESÕES IMPORTANTES NESTA ÉPOCA (Se houver, use como desculpa ou motivo do fracasso)]:
${lesoesTexto ? lesoesTexto : 'Nenhuma lesão grave registrada.'}

[ROTEIRO DO PROGRAMA DO ANO PASSADO (Seja CONTINUIDADE disso)]:
${memoriaAnteriorTexto ? memoriaAnteriorTexto : 'Nenhum registro do ano passado.'}

!!! REGRA CRÍTICA DE IDIOMA E ESTILO !!!
O roteiro geral é em Português do Brasil (PT-BR) dublado, MAS VOCÊ É PROIBIDO DE TRADUZIR:
1. Nomes de Times da NBA (Sempre fale Lakers, Bulls, Celtics, Heat, etc).
2. Termos Técnicos e Gírias de Basquete (Sempre use: Dunk, Three-peat, MVP, Hooper, Draft, Pick and Roll, Crossover, Posterize).
Não traduza "Three-peat" para "Tricampeonato", diga "Three-peat". Não traduza "Dunk" para "Enterrada".

Você está autorizado a usar palavrões no calor da emoção (ex: "porra", "caralho", "puta que pariu", "fodeu"), mas evite gírias forçadas de regiões específicas. Mantenha um tom natural de transmissão informal.

Regras de Personalidade Dublada:
1. Ernie (Ernani): Sempre profissional, tenta controlar a bagunça, passa os dados e chama os outros. Não fala palavrão.
2. Chuck (Barkley): Ranzinza, crítico, acha que os hoopers de hoje são frouxos. Xinga muito. Gosta de fazer previsões furadas gritando "Eu ga-ran-to!". 
3. Shaq: Sensível a críticas, adora zoar o Chuck. Defende muito os pivôs e critica quem não joga físico. Ele NÃO deve ficar repetindo que tem anéis o tempo todo, foque na análise do jogo dele.
4. Kenny: Tenta dar uma de analista tático sério ("Deixa eu ir pro telão ali, Ernani..."). Ele NÃO deve ficar contando histórias do Houston Rockets, foque na tática atual.

Instruções Finais:
- Formato de roteiro de teatro (ex: **Shaq:** Eu te digo uma coisa, Ernani...).
- DE EXTREMA IMPORTÂNCIA: Se houver roteiro do ano passado, COBREM UM AO OUTRO pelas promessas ou análises feitas! Ex: "Ano passado o Chuck falou que X não jogava nada, e olha aí!". Dê continuidade à narrativa.
- Se houve mudanças de elenco, eles DEVEM criticar se a troca foi ruim ou elogiar a diretoria se a troca foi boa.
- Se o ${franquia} não ganhou o título, Chuck deve destruí-los nas críticas e culpar a diretoria.
- Máximo de 6 a 8 interações curtas, hilárias, termos de basquete em inglês e alguns palavrões.
- Sem crases de markdown no retorno, retorne apenas o roteiro em texto puro.
`;

    try {
      if ((this.geminiService as any)['model']) {
          const result = await (this.geminiService as any)['model'].generateContent(prompt);
          let texto = result.response.text();
          if (texto.startsWith('```')) {
              texto = texto.split('\n').slice(1, -1).join('\n');
          }
          this.tvScript = texto;

          // Salvar ou atualizar memória no banco de dados para continuidade
          if (this.lembrancas) {
            const debateAtual = this.lembrancas.find(l => String(l.data_evento) === String(this.tvTemporadaAno) && l.titulo === 'Inside the NBA Debate');
            if (debateAtual && debateAtual.id) {
              await this.supabaseService.atualizarLembranca(debateAtual.id, { descricao: this.tvScript });
            } else {
              await this.supabaseService.salvarLembranca({
                liga_id: this.ligaId,
                data_evento: String(this.tvTemporadaAno),
                titulo: 'Inside the NBA Debate',
                descricao: this.tvScript,
                imagem_url: ''
              });
            }
            await this.carregarLembrancas();
          }

      } else {
          this.tvScript = "**Erro:** Satélite fora do ar (Gemini API não conectada).";
      }
    } catch (e) {
      console.error('Erro ao gerar TV', e);
      this.tvScript = "**Erro:** Sinal perdido.";
    } finally {
      this.gerandoTV = false;
    }
  }

  renderMarkdown(text: string) {
    if (!text) return '';
    return text.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--gold)">$1</strong>')
               .replace(/\n/g, '<br>');
  }

  // ====================================================
  // RECUPERAÇÃO - MÉTODOS DO GRÁFICO DE EVOLUÇÃO
  // ====================================================
  mostrarModalEvolucao: boolean = false;
  idoloEvolucao: any = null;
  infograficoDados: any = null;
  @ViewChild('evolucaoChartCanvas') evolucaoChartCanvas!: ElementRef;
  @ViewChild('fimDeEraContainer') fimDeEraContainer?: ElementRef<HTMLElement>;

  abrirGraficoEvolucao(lenda: any) {
    this.idoloEvolucao = lenda;
    this.infograficoDados = {
      nomeTime: this.getNomeAbaAtiva(),
      temporadasCount: lenda.temporadas || 0,
      titulosCount: lenda.titulos || 0,
      idolosCount: lenda.score || 0,
      narrativaIa: 'A lenda construiu seu legado.',
      topIdolos: []
    };
    this.mostrarModalEvolucao = true;

    // Renderizar gráfico
    setTimeout(() => {
      if (this.evolucaoChartCanvas && this.evolucaoChartCanvas.nativeElement) {
        const ctx = this.evolucaoChartCanvas.nativeElement.getContext('2d');
        if ((this as any).evolucaoChartInstance) {
          (this as any).evolucaoChartInstance.destroy();
        }

        const labels = lenda.historicoOvr?.map((h: any) => h.temporada) || [];
        const dataOvr = lenda.historicoOvr?.map((h: any) => h.ovr) || [];

        (this as any).evolucaoChartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{
              label: 'OVR (Overall)',
              data: dataOvr,
              borderColor: '#FFD700',
              backgroundColor: 'rgba(255, 215, 0, 0.1)',
              borderWidth: 3,
              pointBackgroundColor: '#fff',
              pointBorderColor: '#FFD700',
              pointHoverBackgroundColor: '#FFD700',
              pointHoverBorderColor: '#fff',
              pointRadius: 5,
              pointHoverRadius: 7,
              fill: true,
              tension: 0.3
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                labels: { color: '#cbd5e1', font: { family: 'Bebas Neue', size: 16 } }
              },
              tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#FFD700',
                titleFont: { family: 'Bebas Neue', size: 18 },
                bodyFont: { size: 14 },
                padding: 12,
                borderColor: 'rgba(255,215,0,0.3)',
                borderWidth: 1,
                callbacks: {
                  label: (context: any) => ` OVR: ${context.parsed.y}`
                }
              }
            },
            scales: {
              x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#94a3b8', font: { family: 'Bebas Neue', size: 14 } }
              },
              y: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#94a3b8', font: { family: 'Bebas Neue', size: 14 } },
                beginAtZero: false,
                suggestedMin: 70,
                suggestedMax: 99
              }
            }
          }
        });
      }
    }, 100);
  }

  fecharGraficoEvolucao() {
    this.mostrarModalEvolucao = false;
    this.idoloEvolucao = null;
    this.infograficoDados = null;
  }

  // ====================================================
  // RECUPERAÇÃO - MÉTODOS DO MODAL DE TROFÉU
  // ====================================================
  mostrarModalTrofeu: boolean = false;
  trofeuSelecionado: any = null;
  trofeuCampanha: any = null;
  trofeuMVPFinais: string = '';

  fecharModalTrofeu() {
    this.mostrarModalTrofeu = false;
    this.trofeuSelecionado = null;
    this.trofeuCampanha = null;
    this.trofeuMVPFinais = '';
  }

  limpaNomeJogador(nome: string): string {
    return nome ? nome.split(' (')[0] : '';
  }

  // ====================================================
  // RECUPERAÇÃO - MÉTODOS DE MANCHETE DA TEMPORADA E API KEY
  // ====================================================
  mostrarModalManchete: boolean = false;
  gerandoManchete: boolean = false;
  campanhaManchete: any = null;
  geminiApiKey: string = '';

  fecharModalManchete() {
    this.mostrarModalManchete = false;
    this.campanhaManchete = null;
    this.gerandoManchete = false;
  }

  async gerarMancheteTemporada() {
    if (!this.campanhaManchete) return;
    if (!this.geminiService.isConfigurado()) {
      this.mostrarToast('Configure a chave da API do Gemini nas configurações da liga antes de gerar a manchete.', 'info');
      return;
    }

    this.gerandoManchete = true;
    try {
      const tempGlobal = this.temporadas.find(t => t.temporada === this.campanhaManchete.temporada);
      
      const payload = {
        franquia: this.campanhaManchete.franquia,
        temporada: this.campanhaManchete.temporada,
        recorde_wl: this.campanhaManchete.recorde_wl,
        rank_conferencia: this.campanhaManchete.rank_conferencia,
        resultado_playoffs: this.campanhaManchete.resultado_playoffs,
        jogadores_chave: `${this.campanhaManchete.pg || ''}, ${this.campanhaManchete.sg || ''}, ${this.campanhaManchete.sf || ''}`,
        campeao_nba: tempGlobal?.campeao_nba,
        mvp: tempGlobal?.mvp,
        dpoy: tempGlobal?.dpoy
      };

      const texto = await this.geminiService.gerarResumoTemporada(payload);
      this.campanhaManchete.narrativa_ia = texto;

      // Salva no banco de dados para persistência
      if (this.campanhaManchete.id) {
        await this.supabaseService.supabase
          .from('campanhas_franquias')
          .update({ narrativa_ia: texto })
          .eq('id', this.campanhaManchete.id);
      }
      this.mostrarToast('Manchete esportiva gerada e salva!', 'sucesso');
    } catch (e) {
      console.error(e);
      this.mostrarToast('Erro ao gerar manchete. Verifique sua chave da API do Gemini.', 'erro');
    } finally {
      this.gerandoManchete = false;
      this.cdr.detectChanges();
    }
  }

  salvarGeminiApiKey() {
    if (this.geminiApiKey && this.geminiApiKey.trim()) {
      this.geminiService.salvarApiKey(this.geminiApiKey.trim());
      this.mostrarToast('Chave da API do Gemini salva com sucesso!', 'sucesso');
    } else {
      this.geminiService.removerApiKey();
      this.mostrarToast('Chave da API do Gemini removida.', 'info');
    }
  }

  gerandoInfografico: boolean = false;

  mostrarToast(mensagem: string, tipo: 'sucesso' | 'erro' | 'info' = 'info'): void {
    const id = ++this.toastSeq;
    this.toasts.push({ id, mensagem, tipo });
    this.cdr.detectChanges();
    setTimeout(() => this.fecharToast(id), 4200);
  }

  fecharToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.cdr.detectChanges();
  }

  abrirModalTrofeu(t: any) {
    this.trofeuSelecionado = t;
    const campMatch = this.campanhasTime.find(c => c.temporada === t?.temporada) || t;
    this.trofeuCampanha = campMatch;
    const tempGlobal = this.temporadas.find(tg => tg.temporada === t?.temporada);
    this.trofeuMVPFinais = tempGlobal?.finals_mvp || tempGlobal?.mvp || '';
    this.mostrarModalTrofeu = true;
  }

  abrirModalManchete(camp: any) {
    this.campanhaManchete = camp;
    this.mostrarModalManchete = true;
  }

  async copiarPromptImagemIA(selectIA: string) {
    const temp = selectIA
      ? this.temporadas.find(t => String(t.id) === String(selectIA) || t.temporada === selectIA)
      : this.temporadas[0];

    if (!temp) {
      this.mostrarToast('Escolha um ano com temporada registrada para gerar o prompt.', 'info');
      return;
    }

    const campeao = temp.campeao_nba || 'NBA Champions';
    const heroi = temp.finals_mvp || temp.mvp || 'the Finals MVP superstar';
    const placar = temp.resultado_finais ? ` (${temp.resultado_finais})` : '';
    const prompt = `Photorealistic Sports Illustrated editorial photo of ${heroi} wearing the ${campeao} jersey holding the golden Larry O'Brien NBA Championship trophy at center court during the ${temp.temporada} NBA Finals celebration${placar}, golden confetti falling from arena rafters, dramatic stadium rim lighting, 85mm lens, ultra-detailed, 8k.`;

    try {
      await navigator.clipboard.writeText(prompt);
      this.mostrarToast(`Prompt da temporada ${temp.temporada} copiado para a área de transferência!`, 'sucesso');
    } catch {
      this.mostrarToast('Não foi possível acessar a área de transferência do navegador.', 'erro');
    }
  }

  async gerarInfograficoFimDeEra() {
    if (this.gerandoInfografico) return;
    const nomeTime = this.getNomeAbaAtiva();
    if (!nomeTime) return;

    this.gerandoInfografico = true;
    this.cdr.detectChanges();

    try {
      const resumo = this.getResumoFranquia();
      const goat = this.lendasTime[0]?.nome || 'grandes estrelas';
      let narrativa = `Foram ${this.campanhasTime.length} temporadas intensas sob o comando do ${nomeTime}, acumulando um retrospecto de ${resumo.vitorias}-${resumo.derrotas} (${resumo.pct}) e ${resumo.titulos} ${resumo.titulos === 1 ? 'título mundial' : 'títulos mundiais'} liderados por ${goat}.`;

      const ultimaCamp = this.campanhasTime[0];
      if (ultimaCamp?.narrativa_ia) {
        narrativa = ultimaCamp.narrativa_ia;
      }

      this.infograficoDados = {
        nomeTime,
        temporadasCount: this.campanhasTime.length,
        titulosCount: resumo.titulos,
        idolosCount: this.lendasTime.length,
        narrativaIa: narrativa,
        topIdolos: this.lendasTime.slice(0, 3).map(l => ({
          nome: l.nome,
          categoria: l.categoria,
          foto: this.getFotoJogador(l.nome),
          campeao: l.anosTitulos?.length || 0,
          mvp: l.anosMvp?.length || 0
        }))
      };

      this.cdr.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 250));

      const container = this.fimDeEraContainer?.nativeElement;
      if (!container) {
        throw new Error('Container de exportação não encontrado.');
      }

      container.style.setProperty('--infografico-cor', this.getCorAbaAtiva() || '#1d428a');
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(container, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#09090b'
      });

      const link = document.createElement('a');
      const slug = nomeTime.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.download = `fim-de-era-${slug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      this.mostrarToast(`Pôster Fim de Era (${nomeTime}) exportado com sucesso!`, 'sucesso');
    } catch (err) {
      console.error('Erro ao gerar infográfico Fim de Era:', err);
      this.mostrarToast('Erro ao renderizar a imagem Fim de Era.', 'erro');
    } finally {
      this.gerandoInfografico = false;
      this.cdr.detectChanges();
    }
  }

  async excluirCampanhaTime(camp: ICampanhaFranquia, event?: Event): Promise<void> {
    if (event) event.stopPropagation();
    if (!camp.id || !this.ligaId) return;
    if (!confirm(`Deseja realmente excluir o registro da temporada ${camp.temporada} desta franquia?`)) return;

    try {
      await this.supabaseService.deletarCampanhaFranquia(camp.id);
      const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
      if (timeAtivo) {
        const campanhasBrutas = await this.supabaseService.getCampanhasDaFranquia(this.ligaId, timeAtivo.nome);
        this.campanhasTime = campanhasBrutas.map(c => this.normalizarCampanhaCarregada(c));
        await this.sincronizarEAtualizarIdolos(timeAtivo.nome);
        setTimeout(() => this.renderDynastyChart(), 80);
      }
      if (this.editandoIdTime === camp.id) {
        this.cancelarEdicaoTime();
      }
      this.mostrarToast(`Temporada ${camp.temporada} removida da franquia.`, 'sucesso');
    } catch (err) {
      console.error('Erro ao excluir campanha:', err);
      this.mostrarToast('Não foi possível excluir a temporada.', 'erro');
    }
  }

  async excluirTemporadaGeral(temp: ITemporadaGeral, event?: Event): Promise<void> {
    if (event) event.stopPropagation();
    if (!temp.id || !this.ligaId) return;
    if (!confirm(`Deseja realmente excluir a temporada ${temp.temporada} da História Geral da NBA?`)) return;

    try {
      await this.supabaseService.deletarTemporadaGeral(temp.id);
      await this.carregarHistorico();
      if (this.editandoIdGeral === temp.id) {
        this.cancelarEdicaoGeral();
      }
      this.mostrarToast(`Temporada ${temp.temporada} excluída da História Geral.`, 'sucesso');
    } catch (err) {
      console.error('Erro ao excluir temporada geral:', err);
      this.mostrarToast('Não foi possível excluir a temporada.', 'erro');
    }
  }

  getTemporadasGeraisFiltradas(): ITemporadaGeral[] {
    if (!this.temporadas) return [];
    const termo = (this.filtroGeralTexto || '').trim().toLowerCase();
    if (!termo) return this.temporadas;
    return this.temporadas.filter(t => {
      const campos = [
        t.temporada,
        t.campeao_nba,
        t.campeao_oeste,
        t.campeao_leste,
        t.resultado_finais,
        t.mvp,
        t.finals_mvp,
        t.rookie_of_the_year,
        t.sixth_man,
        t.dpoy,
        t.mip,
        t.executivo_do_ano
      ];
      return campos.some(v => v && String(v).toLowerCase().includes(termo));
    });
  }

  getTimesPreDefinidosFiltrados(): any[] {
    const termo = (this.buscaTimeModal || '').trim().toLowerCase();
    if (!termo) return this.timesPreDefinidos;
    return this.timesPreDefinidos.filter(t => t.nome.toLowerCase().includes(termo));
  }

  private agruparPremiosRanking(campo: keyof ITemporadaGeral): Array<{ nome: string; total: number }> {
    const contagem: Record<string, { nome: string; total: number }> = {};
    for (const t of this.temporadas || []) {
      const bruto = t[campo];
      if (!bruto || typeof bruto !== 'string') continue;
      const limpo = this.limparNomeJogador(bruto).trim();
      if (!limpo || limpo === '—' || limpo === '-') continue;
      const chave = limpo
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[’'`]/g, "'")
        .replace(/\s+/g, ' ')
        .toLowerCase();
      if (!contagem[chave]) contagem[chave] = { nome: limpo, total: 0 };
      contagem[chave].total++;
    }
    return Object.values(contagem).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome));
  }

  get topFinalsMVPs() {
    return this.agruparPremiosRanking('finals_mvp');
  }

  get topROYs() {
    return this.agruparPremiosRanking('rookie_of_the_year');
  }

  get topSixthMen() {
    return this.agruparPremiosRanking('sixth_man');
  }

  // ====================================================
  // MODAL VITRINE DE TROFÉUS INDIVIDUAL
  // ====================================================
  mostrarModalVitrine = false;
  trofeuVitrineSelecionado: any = null;

  abrirTrofeuVitrine(trofeu: any) {
    this.trofeuVitrineSelecionado = trofeu;
    this.mostrarModalVitrine = true;
  }
  
  fecharTrofeuVitrine() {
    this.mostrarModalVitrine = false;
    this.trofeuVitrineSelecionado = null;
  }

  getNomePremio(tipo: string): string {
    switch (tipo) {
      case 'larry-obrien': return 'Campeão da NBA';
      case 'mvp': return 'Most Valuable Player (MVP)';
      case 'fmvp': return 'Finals MVP';
      case 'dpoy': return 'Defensive Player of the Year';
      case 'roy': return 'Rookie of the Year';
      case '6man': return 'Sixth Man of the Year';
      case 'executivo': return 'Executivo do Ano';
      case 'conferencia': return 'Campeão de Conferência';
      default: return 'Honraria';
    }
  }

  // ====================================================
  // MODAL DE DRAFT E TROCAS (TIMELINE)
  // ====================================================
  abrirModalTransacao() {
    this.novaTransacao = {
      liga_id: this.ligaId!,
      franquia: this.getNomeAbaAtiva(),
      temporada: '',
      tipo: 'TRADE',
      jogador: '',
      detalhes: ''
    };
    this.mostrarModalTransacao = true;
  }

  fecharModalTransacao() {
    this.mostrarModalTransacao = false;
  }

  async salvarTransacao() {
    if (!this.novaTransacao.jogador || !this.novaTransacao.temporada) return;
    
    try {
      await this.supabaseService.inserirTransacao(this.novaTransacao);
      this.fecharModalTransacao();
      if (this.abaAtiva && this.abaAtiva !== 'geral' && this.abaAtiva !== 'lembrancas') {
        const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
        if (timeAtivo) {
          await this.carregarTransacoes(timeAtivo.nome);
        }
      }
      this.cdr.detectChanges();
    } catch (err: any) {
      console.error('Erro ao salvar transação', err);
      alert('Erro ao salvar no banco (Timeline): ' + (err.message || 'Erro desconhecido. Verifique se a tabela nba_transacoes foi criada corretamente no Supabase.'));
    }
  }

  async excluirTransacao(id?: string) {
    if (!id) return;
    if (confirm('Deseja excluir este evento histórico?')) {
      try {
        await this.supabaseService.deletarTransacao(id);
        if (this.abaAtiva && this.abaAtiva !== 'geral' && this.abaAtiva !== 'lembrancas') {
          const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
          if (timeAtivo) await this.carregarTransacoes(timeAtivo.nome);
        }
      } catch (err) {
        console.error('Erro ao excluir transação', err);
      }
    }
  }

  transacoesTimeline: any[] = [];
  rivaisHistoricos: any[] = [];

  async carregarTransacoes(nomeFranquia: string) {
    if (!this.ligaId) return;
    try {
      this.transacoes = await this.supabaseService.getTransacoes(this.ligaId, nomeFranquia);
      this.atualizarListasComputadas();
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      this.transacoes = [];
      this.atualizarListasComputadas();
      this.cdr.detectChanges();
    }
  }

  atualizarListasComputadas() {
    this.transacoesTimeline = this.transacoes.filter(t => t.tipo !== 'PLAYOFF_SERIES');
    this.rivaisHistoricos = this.calcularRivaisHistoricos();
  }

  // MODAL DE SÉRIES DE PLAYOFFS E RIVALIDADES
  // ====================================================
  mostrarModalPlayoffSeries = false;
  novaPlayoffSeries = {
    temporada: '',
    fase: '1ª Rodada',
    adversario: '',
    placar: '',
    resultado: 'Vitória',
    destaque: ''
  };

  abrirModalPlayoffSeries(prefillTemporada: string = '') {
    this.novaPlayoffSeries = {
      temporada: prefillTemporada,
      fase: '1ª Rodada',
      adversario: '',
      placar: '',
      resultado: 'Vitória',
      destaque: ''
    };
    this.mostrarModalPlayoffSeries = true;
  }

  fecharModalPlayoffSeries() {
    this.mostrarModalPlayoffSeries = false;
  }

  mostrarModalPlayoffRun = false;
  playoffRunTemporada = '';
  playoffRunSeries: any[] = [];

  abrirPlayoffRunModal(temporada: string) {
    this.playoffRunTemporada = temporada;
    const series = this.transacoes.filter(t => t.tipo === 'PLAYOFF_SERIES' && t.temporada === temporada);
    
    // Sort phases: 1ª Rodada -> Semifinal de Conferência -> Final de Conferência -> Finais da NBA
    const ordem = ['1ª Rodada', 'Semifinal de Conferência', 'Final de Conferência', 'Finais da NBA'];
    
    this.playoffRunSeries = series.map(s => {
      let det = {};
      try { det = JSON.parse(s.detalhes || '{}'); } catch(e){}
      return {
        id: s.id,
        adversario: s.jogador,
        fase: (det as any).fase || '',
        placar: (det as any).placar || '',
        resultado: (det as any).resultado || '',
        destaque: (det as any).destaque || ''
      };
    }).sort((a, b) => ordem.indexOf(a.fase) - ordem.indexOf(b.fase));

    this.mostrarModalPlayoffRun = true;
  }

  fecharModalPlayoffRun() {
    this.mostrarModalPlayoffRun = false;
  }

  deletarPlayoffSeries(id: string) {
    if (confirm('Tem certeza que deseja deletar esta série de playoffs?')) {
      this.supabaseService.deletarTransacao(id).then(async () => {
        const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
        if (timeAtivo) {
          await this.carregarTransacoes(timeAtivo.nome);
          this.abrirPlayoffRunModal(this.playoffRunTemporada); // refresh modal
        }
      });
    }
  }

  async salvarPlayoffSeries() {
    if (!this.novaPlayoffSeries.temporada || !this.novaPlayoffSeries.adversario) {
      alert('Preencha a temporada e o adversário.');
      return;
    }
    const transacao: any = {
      liga_id: this.ligaId!,
      franquia: this.getNomeAbaAtiva(),
      temporada: this.novaPlayoffSeries.temporada,
      tipo: 'PLAYOFF_SERIES',
      jogador: this.novaPlayoffSeries.adversario,
      detalhes: JSON.stringify({
        fase: this.novaPlayoffSeries.fase,
        placar: this.novaPlayoffSeries.placar,
        resultado: this.novaPlayoffSeries.resultado,
        destaque: this.novaPlayoffSeries.destaque
      })
    };

    try {
      await this.supabaseService.inserirTransacao(transacao);
      this.fecharModalPlayoffSeries();
      if (this.abaAtiva && this.abaAtiva !== 'geral' && this.abaAtiva !== 'lembrancas') {
        const timeAtivo = this.franquias.find(f => f.id === this.abaAtiva);
        if (timeAtivo) {
          await this.carregarTransacoes(timeAtivo.nome);
        }
      }
      this.cdr.detectChanges();
    } catch (err: any) {
      console.error(err);
      alert('Erro ao salvar série de playoffs: ' + err.message);
    }
  }

  calcularRivaisHistoricos(): any[] {
    const series = this.transacoes.filter(t => t.tipo === 'PLAYOFF_SERIES');
    const rivaisMap: { [key: string]: any } = {};

    for (const s of series) {
      const adv = s.jogador;
      if (!rivaisMap[adv]) {
        rivaisMap[adv] = {
          nomeAdversario: adv,
          vitorias: 0,
          derrotas: 0,
          ultimaTemporada: s.temporada,
          series: []
        };
      }
      let detalhesObj: any = {};
      try {
         detalhesObj = JSON.parse(s.detalhes || '{}');
      } catch (e) {}

      const vitoria = detalhesObj.resultado === 'Vitória';
      if (vitoria) rivaisMap[adv].vitorias++;
      else rivaisMap[adv].derrotas++;

      if (s.temporada > rivaisMap[adv].ultimaTemporada) {
         rivaisMap[adv].ultimaTemporada = s.temporada;
      }

      rivaisMap[adv].series.push({
        id: s.id,
        temporada: s.temporada,
        fase: detalhesObj.fase || '',
        resultado: detalhesObj.resultado || '',
        placar: detalhesObj.placar || '',
        destaque: detalhesObj.destaque || ''
      });
    }

    return Object.values(rivaisMap).sort((a, b) => (b.vitorias + b.derrotas) - (a.vitorias + a.derrotas));
  }

}