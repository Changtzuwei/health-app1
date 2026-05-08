let selectedMetric = "bmi";

let selectedMood = "😊 心情愉悅";
let latestBMI = null;
let answered = false;
let quizIndex = 0;
let quizScore = 0;
let currentLevel = "easy";

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  const targetPage = document.getElementById(pageId);

  if (!targetPage) {
    alert("找不到頁面：" + pageId);
    return;
  }

  targetPage.classList.remove("hidden");

  if (pageId === "quiz-page") {
    quizIndex = 0;
    quizScore = 0;
    loadQuestion();
    updateQuizProgress();
  }
}

function calculateBMI(height, weight) {
  const h = Number(height) / 100;

  if (!h || !weight) {
    return "--";
  }

  return (Number(weight) / (h * h)).toFixed(1);
}

function calculateHomeBMI() {
  const height = document.getElementById("home-height").value;
  const weight = document.getElementById("home-weight").value;

  if (!height || !weight) {
    alert("請先輸入身高與體重！");
    return;
  }

  latestBMI = calculateBMI(height, weight);
  alert(`你的 BMI 是：${latestBMI}`);
}

function updateRecordStatus() {
  const btn = document.getElementById("record-status-btn");

  if (!btn) return;

  btn.innerText = "✅ 今日已完成紀錄";
  btn.classList.add("done");
}

function saveData() {
  const height = document.getElementById("height").value;
  const weight = document.getElementById("weight").value;
  const systolic = Number(document.getElementById("systolic").value);
  const diastolic = Number(document.getElementById("diastolic").value);
  const pulse = Number(document.getElementById("pulse").value);
  const chest = document.getElementById("chest").value;
  const waist = document.getElementById("waist").value;
  const hip = document.getElementById("hip").value;

  if (!height || !weight || !systolic || !diastolic || !pulse) {
    alert("請填寫完整基本資料：身高、體重、血壓、脈搏！");
    return;
  }

  const bmi = calculateBMI(height, weight);

  const data = {
    height,
    weight,
    systolic,
    diastolic,
    pulse,
    chest,
    waist,
    hip,
    mood: selectedMood,
    bmi
  };

  localStorage.setItem("healthData", JSON.stringify(data));

  let history = JSON.parse(localStorage.getItem("healthHistory")) || [];

  history.push({
    date: new Date().toISOString().slice(0, 10),
    height,
    weight,
    systolic,
    diastolic,
    pulse,
    chest,
    waist,
    hip,
    bmi
  });

  localStorage.setItem("healthHistory", JSON.stringify(history));

  updateRecordStatus();
  analyze();

  let warnings = [];

  if (systolic >= 140 || diastolic >= 90) {
    warnings.push("⚠ 血壓偏高，建議固定時間量測並採低鹽飲食。");
  }

  if (diastolic <= 50) {
    warnings.push("⚠ 舒張壓偏低，可能出現頭暈或無力症狀。");
  }

  if (pulse > 100) {
    warnings.push("⚠ 脈搏偏快，建議休息與觀察。");
  }

  if (bmi >= 27) {
    warnings.push("⚠ BMI 過高，建議控制飲食與運動。");
  }

  let message = `🚨 警示提醒`;

  if (warnings.length > 0) {
    message += `<br><br>${warnings.join("<br><br>")}`;
  } else {
    message += `<br><br>目前數值大致穩定，請持續維持良好生活習慣。`;
  }

  const popupMessage = document.getElementById("popup-message");
  const messagePopup = document.getElementById("message-popup");

  if (popupMessage && messagePopup) {
    popupMessage.innerHTML = message;
    messagePopup.classList.remove("hidden");
  }

  const emergency =
    systolic >= 180 ||
    diastolic >= 120 ||
    diastolic <= 50 ||
    pulse >= 140 ||
    pulse <= 40;

  if (emergency) {
    setTimeout(() => {
      showEmergencyPopup([
        "🚨 偵測到危險健康數值！",
        systolic >= 180 ? "收縮壓過高，可能有高血壓危象風險。" : "",
        diastolic >= 120 ? "舒張壓過高，可能有急性心血管風險。" : "",
        diastolic <= 50 ? "舒張壓過低，可能出現頭暈、無力或昏倒風險。" : "",
        pulse >= 140 ? "脈搏過快，可能有心律異常風險。" : "",
        pulse <= 40 ? "脈搏過慢，可能有昏厥風險。" : ""
      ].filter(Boolean));
    }, 600);
  }
}

function analyze() {
  const data = JSON.parse(localStorage.getItem("healthData"));

  if (!data) {
    alert("請先完成每日紀錄！");
    return;
  }

  let healthScore = 100;
  let advice = [];

  const systolic = Number(data.systolic);
  const diastolic = Number(data.diastolic);
  const pulse = Number(data.pulse);
  const bmi = Number(data.bmi);
  const waist = Number(data.waist);

  if (systolic >= 140 || diastolic >= 90) {
    healthScore -= 20;

    advice.push("⚠ 血壓偏高，建議固定時間量測並減少高鹽、高油食物。");
    advice.push("⚠ 建議避免熬夜、情緒壓力與過量咖啡因。");
    advice.push("⚠ 若持續偏高，建議至醫療院所進一步檢查。");
  }

  else if (systolic <= 90 || diastolic <= 60) {
    healthScore -= 20;

    advice.push("⚠ 血壓偏低，可能出現頭暈、無力或疲倦。");
    advice.push("⚠ 建議先休息並補充水分，避免突然站起。");
    advice.push("⚠ 若持續不舒服或暈眩，建議盡快就醫。");
  }

  else {
    advice.push("✅ 血壓目前位於正常範圍，請持續維持良好生活習慣。");
  }

  if (bmi < 18.5) {
    healthScore -= 10;
    advice.push("⚠ BMI 偏低，建議注意營養攝取。");
  }

  else if (bmi >= 24) {
    healthScore -= 10;
    advice.push("⚠ BMI 偏高，建議增加活動量並控制飲食。");
  }

  if (waist >= 90) {
    healthScore -= 10;
    advice.push("⚠ 腰圍偏高，需注意腹部肥胖與慢性病風險。");
  }

  if (pulse > 100 || pulse < 50) {
    healthScore -= 10;
    advice.push("⚠ 脈搏異常，建議休息後重新測量，必要時就醫。");
  }

  if (
    data.mood.includes("壓力") ||
    data.mood.includes("煩躁") ||
    data.mood.includes("疲累") ||
    data.mood.includes("生氣") ||
    data.mood.includes("不佳")
  ) {
    healthScore -= 10;
    advice.push("⚠ 今日心理狀態較緊繃，建議適度休息與放鬆。");
  }

  if (healthScore < 0) healthScore = 0;

  const circleScore = document.getElementById("circle-score");
  const homeScore = document.getElementById("home-score");
  const scoreCircle = document.querySelector(".score-circle");

  if (circleScore) {
    circleScore.innerText = healthScore;
  }

  if (homeScore) {
    homeScore.innerText = `📊 健康分數：${healthScore} 分`;
  }

  if (scoreCircle) {
    scoreCircle.style.background =
      `conic-gradient(#8b6f5a 0% ${healthScore}%, #e1d2bf ${healthScore}% 100%)`;
  }

  const reportHeight = document.getElementById("report-height");
  const reportWeight = document.getElementById("report-weight");
  const reportBmi = document.getElementById("report-bmi");
  const reportWaist = document.getElementById("report-waist");
  const reportHip = document.getElementById("report-hip");
  const reportChest = document.getElementById("report-chest");
  const reportSbp = document.getElementById("report-sbp");
  const reportDbp = document.getElementById("report-dbp");
  const reportBp = document.getElementById("report-bp");
  const reportPulse = document.getElementById("report-pulse");

  if (reportHeight) reportHeight.innerText = data.height;
  if (reportWeight) reportWeight.innerText = data.weight;
  if (reportBmi) reportBmi.innerText = data.bmi;
  if (reportWaist) reportWaist.innerText = data.waist || "--";
  if (reportHip) reportHip.innerText = data.hip || "--";
  if (reportChest) reportChest.innerText = data.chest || "--";
  if (reportSbp) reportSbp.innerText = data.systolic;
  if (reportDbp) reportDbp.innerText = data.diastolic;
  if (reportBp) reportBp.innerText = `${data.systolic} / ${data.diastolic}`;
  if (reportPulse) reportPulse.innerText = data.pulse;

  if (reportSbp) {
    reportSbp.style.color = systolic >= 140 ? "#d64545" : "#6b4d38";
  }

  if (reportDbp) {
    reportDbp.style.color =
      diastolic >= 90 || diastolic <= 50
        ? "#d64545"
        : "#6b4d38";
  }

  if (reportBmi) {
    reportBmi.style.color =
      bmi < 18.5 || bmi >= 24
        ? "#d64545"
        : "#6b4d38";
  }

  if (reportPulse) {
    reportPulse.style.color =
      pulse > 100 || pulse < 50
        ? "#d64545"
        : "#6b4d38";
  }

  if (reportWaist) {
    reportWaist.style.color =
      waist >= 90
        ? "#d64545"
        : "#6b4d38";
  }

  let summary = "";

  if (healthScore >= 80) {
    summary =
      "目前整體健康狀態穩定，大部分數值位於正常範圍。建議持續保持規律作息、均衡飲食與適度運動。";
  }

  else if (healthScore >= 60) {
    summary =
      "目前部分健康數值需要持續追蹤，建議注意血壓、脈搏與生活壓力變化，並調整生活習慣。";
  }

  else {
    summary =
      "目前健康風險較高，部分數值已明顯偏離正常範圍，建議儘早休息並尋求專業醫療協助。";
  }

  const reportSummary = document.getElementById("report-summary");
  const reportAdvice = document.getElementById("report-advice");

  if (reportSummary) {
    reportSummary.innerText = summary;
  }

  if (reportAdvice) {
    reportAdvice.innerHTML =
      advice.length
        ? advice.map(item => `<li>${item}</li>`).join("")
        : "<li>目前數值大致穩定，建議維持均衡飲食、規律運動與定期追蹤。</li>";
  }
}

function showCharts() {
  analyze();
  showPage("report-page");
}

/* ===== 知識問答 ===== */

function startQuiz(level) {
  currentLevel = level;
  quizIndex = 0;
  quizScore = 0;
  showPage("quiz-page");
  loadQuestion();
  updateQuizProgress();
}

const easyQuestions = [

  {
    q: "洗手時使用肥皂搓揉「手部各處」至少 20 秒，主要原因為何？",
    options: [
      "為了讓肥皂的香味留在手上",
      "確保肥皂成分有足夠時間破壞病毒包膜與帶走髒汙",
      "為了讓手部的血管擴張",
      "這是為了節省水資源"
    ],
    answer: 1,
    explain: [
      "A：香味與殺菌效果無關。",
      "B：正確答案。20秒是物理摩擦與化學分解病菌結構所需時間。",
      "C：洗手重點在清潔。",
      "D：與節水無關。"
    ]
  },

  {
    q: "關於洗手時機，下列哪一個情境最容易被忽略但卻非常重要？",
    options: [
      "吃飯前",
      "從醫院回來後",
      "接觸公共設施後",
      "手上有明顯汙泥時"
    ],
    answer: 2,
    explain: [
      "A：多數人會記得。",
      "B：醫院本來就會提高警覺。",
      "C：正確答案。公共設施是病菌傳播熱點。",
      "D：有髒汙通常會主動洗手。"
    ]
  },

  {
    q: "接觸公共設施後最需要做什麼？",
    options: [
      "馬上睡覺",
      "立刻洗手",
      "喝飲料",
      "揉眼睛"
    ],
    answer: 1,
    explain: [
      "A：與清潔無關。",
      "B：正確答案。公共設施病菌多。",
      "C：無法消毒。",
      "D：容易把病菌帶入眼睛。"
    ]
  },

  {
    q: "流感疫苗為什麼建議每年接種？",
    options: [
      "因為會過期",
      "因為病毒會變異",
      "因為打了會感冒",
      "因為只能保護一天"
    ],
    answer: 1,
    explain: [
      "A：不是主要原因。",
      "B：正確答案。流感病毒每年可能改變。",
      "C：疫苗不會造成真正流感。",
      "D：保護時間不只一天。"
    ]
  },

  {
    q: "沒有面紙時咳嗽應該怎麼做？",
    options: [
      "用手掌遮住",
      "對空氣咳",
      "用手肘衣袖遮住口鼻",
      "對地板咳"
    ],
    answer: 2,
    explain: [
      "A：手掌會沾滿病菌。",
      "B：病菌仍會散播。",
      "C：正確答案。能減少飛沫傳播。",
      "D：飛沫仍會殘留。"
    ]
  },

  {
    q: "佩戴口罩最重要的是什麼？",
    options: [
      "顏色好看",
      "戴兩層",
      "與臉部密合",
      "只遮嘴巴"
    ],
    answer: 2,
    explain: [
      "A：與防護效果無關。",
      "B：不一定比較好。",
      "C：正確答案。密合度最重要。",
      "D：鼻子也要遮住。"
    ]
  },

  {
    q: "高血壓被稱為沉默殺手的原因是？",
    options: [
      "會傳染",
      "通常早期沒症狀",
      "只在晚上發病",
      "會讓人失聲"
    ],
    answer: 1,
    explain: [
      "A：高血壓不會傳染。",
      "B：正確答案。很多人長期沒感覺。",
      "C：血壓全天都會變化。",
      "D：與聲音無關。"
    ]
  },

  {
    q: "對心臟最有幫助的運動是？",
    options: [
      "完全不動",
      "中等強度運動",
      "每天馬拉松",
      "只有手指運動"
    ],
    answer: 1,
    explain: [
      "A：缺乏運動不健康。",
      "B：正確答案。最安全有效。",
      "C：一般人負擔太大。",
      "D：強度不足。"
    ]
  },

  {
    q: "量血壓前30分鐘應避免什麼？",
    options: [
      "休息",
      "喝白開水",
      "喝咖啡或抽菸",
      "坐著"
    ],
    answer: 2,
    explain: [
      "A：休息有助穩定。",
      "B：影響不大。",
      "C：正確答案。會讓血壓上升。",
      "D：是正確動作。"
    ]
  },

  {
    q: "糖尿病低血糖時可能出現什麼症狀？",
    options: [
      "冷汗發抖",
      "精神超好",
      "皮膚變白",
      "不會餓"
    ],
    answer: 0,
    explain: [
      "A：正確答案。是低血糖警訊。",
      "B：低血糖通常不舒服。",
      "C：不是典型症狀。",
      "D：低血糖可能很餓。"
    ]
  },

  {
    q: "糖尿病患者低血糖時應如何處理？",
    options: [
      "打胰島素",
      "立刻補充糖分",
      "去跑步",
      "睡覺"
    ],
    answer: 1,
    explain: [
      "A：可能更危險。",
      "B：正確答案。需立即補糖。",
      "C：運動會更低血糖。",
      "D：可能昏迷。"
    ]
  },

  {
    q: "低GI食物的優點是？",
    options: [
      "血糖上升較穩定",
      "完全沒熱量",
      "比較甜",
      "不用控制份量"
    ],
    answer: 0,
    explain: [
      "A：正確答案。能減少血糖波動。",
      "B：仍有熱量。",
      "C：不一定甜。",
      "D：仍需控制。"
    ]
  },

  {
    q: "天天五蔬果代表什麼？",
    options: [
      "五杯果汁",
      "五種糖果",
      "三份蔬菜兩份水果",
      "五顆蘋果"
    ],
    answer: 2,
    explain: [
      "A：糖分太高。",
      "B：不是健康飲食。",
      "C：正確答案。",
      "D：營養不均衡。"
    ]
  },

  {
    q: "加工肉品最大的問題是什麼？",
    options: [
      "太便宜",
      "含有高鈉",
      "沒有熱量",
      "沒有味道"
    ],
    answer: 1,
    explain: [
      "A：與健康無關。",
      "B：正確答案。容易增加心血管負擔。",
      "C：仍有熱量。",
      "D：通常味道很重。"
    ]
  },

  {
    q: "看螢幕30分鐘後最好的休息方式是？",
    options: [
      "滑手機",
      "遠眺",
      "看書",
      "玩遊戲"
    ],
    answer: 1,
    explain: [
      "A：還是在近距離用眼。",
      "B：正確答案。能放鬆眼睛。",
      "C：依然用眼。",
      "D：會更疲勞。"
    ]
  },

  {
    q: "牙線最主要的功能是？",
    options: [
      "讓牙齒變白",
      "清除牙縫細菌",
      "讓牙齒變大",
      "取代刷牙"
    ],
    answer: 1,
    explain: [
      "A：牙線不會美白。",
      "B：正確答案。牙刷刷不到牙縫。",
      "C：牙齒不會變大。",
      "D：牙線不能取代刷牙。"
    ]
  },

  {
    q: "近視最主要的結構變化是？",
    options: [
      "眼軸拉長",
      "眼球縮小",
      "眼皮變厚",
      "角膜消失"
    ],
    answer: 0,
    explain: [
      "A：正確答案。",
      "B：並非近視原因。",
      "C：無關。",
      "D：不可能發生。"
    ]
  },

  {
    q: "長期戴隱形眼鏡睡覺可能造成什麼？",
    options: [
      "失明風險",
      "視力變超好",
      "眼鏡融化",
      "頭髮變長"
    ],
    answer: 0,
    explain: [
      "A：正確答案。可能角膜潰瘍。",
      "B：不會。",
      "C：鏡片不會融化。",
      "D：與頭髮無關。"
    ]
  },

  {
    q: "刷牙時建議刷毛與牙齦呈幾度角？",
    options: [
      "0度",
      "45度",
      "90度",
      "180度"
    ],
    answer: 1,
    explain: [
      "A：無法清潔牙齦溝。",
      "B：正確答案。能清潔牙齦與牙齒交界。",
      "C：容易磨損牙齒。",
      "D：不正確。"
    ]
  },

  {
    q: "高血壓患者飲食應減少什麼？",
    options: [
      "蔬菜",
      "水果",
      "鹽分",
      "白開水"
    ],
    answer: 2,
    explain: [
      "A：蔬菜有益健康。",
      "B：適量水果可以攝取。",
      "C：正確答案。高鹽容易升高血壓。",
      "D：水分仍需補充。"
    ]
  },

  {
    q: "抽菸最容易傷害哪個系統？",
    options: [
      "心血管系統",
      "指甲",
      "頭髮",
      "骨頭長度"
    ],
    answer: 0,
    explain: [
      "A：正確答案。會增加中風與心臟病風險。",
      "B：不是主要傷害。",
      "C：非主要影響。",
      "D：無直接關聯。"
    ]
  },

  {
    q: "中風FAST中的F代表什麼？",
    options: [
      "Face臉部",
      "Food食物",
      "Fast快速",
      "Finger手指"
    ],
    answer: 0,
    explain: [
      "A：正確答案。觀察臉部歪斜。",
      "B：與急救無關。",
      "C：FAST是縮寫。",
      "D：不是代表手指。"
    ]
  },

  {
    q: "糖尿病患者最重要的血糖長期指標是？",
    options: [
      "體重",
      "BMI",
      "糖化血紅素",
      "身高"
    ],
    answer: 2,
    explain: [
      "A：不是主要血糖指標。",
      "B：與肥胖相關。",
      "C：正確答案。反映2-3個月血糖。",
      "D：與血糖無關。"
    ]
  },

  {
    q: "糖尿病患者為何不建議赤腳走路？",
    options: [
      "腳會變黑",
      "避免受傷感染",
      "比較不好看",
      "容易感冒"
    ],
    answer: 1,
    explain: [
      "A：不是原因。",
      "B：正確答案。小傷口也可能惡化。",
      "C：與外觀無關。",
      "D：與感冒無直接關係。"
    ]
  },

  {
    q: "哪一種飲料最容易造成肥胖？",
    options: [
      "白開水",
      "無糖茶",
      "含糖飲料",
      "黑咖啡"
    ],
    answer: 2,
    explain: [
      "A：沒有熱量。",
      "B：熱量較低。",
      "C：正確答案。糖分容易過量。",
      "D：無糖黑咖啡熱量低。"
    ]
  },

  {
    q: "睡前吃太飽最容易造成什麼問題？",
    options: [
      "胃食道逆流",
      "長高",
      "視力變好",
      "不會累"
    ],
    answer: 0,
    explain: [
      "A：正確答案。",
      "B：與長高無關。",
      "C：無關。",
      "D：仍可能疲累。"
    ]
  },

  {
    q: "每天適度曬太陽有助於身體合成什麼？",
    options: [
      "維生素D",
      "胰島素",
      "抗生素",
      "血紅素"
    ],
    answer: 0,
    explain: [
      "A：正確答案。可幫助骨骼健康。",
      "B：不是曬太陽產生。",
      "C：抗生素不是人體製造。",
      "D：與曬太陽無關。"
    ]
  },

  {
    q: "長時間久坐對健康的影響是？",
    options: [
      "增加慢性病風險",
      "讓身體更健康",
      "增加肺活量",
      "改善血液循環"
    ],
    answer: 0,
    explain: [
      "A：正確答案。",
      "B：久坐反而不健康。",
      "C：不會增加。",
      "D：循環反而變差。"
    ]
  },

  {
    q: "運動前暖身最主要的目的是？",
    options: [
      "增加受傷機率",
      "預防運動傷害",
      "讓鞋子變軟",
      "增加食慾"
    ],
    answer: 1,
    explain: [
      "A：暖身是為了降低傷害。",
      "B：正確答案。",
      "C：不是主要目的。",
      "D：與食慾無關。"
    ]
  },

  {
    q: "WHO建議成年人每週至少運動多久？",
    options: [
      "30分鐘",
      "60分鐘",
      "150分鐘",
      "500分鐘"
    ],
    answer: 2,
    explain: [
      "A：太少。",
      "B：仍不足。",
      "C：正確答案。",
      "D：不是最低標準。"
    ]
  },

  {
    q: "運動後最好的補水方式是？",
    options: [
      "大量喝酒",
      "狂喝冰飲",
      "分次補充白開水",
      "完全不喝"
    ],
    answer: 2,
    explain: [
      "A：酒精會脫水。",
      "B：可能不舒服。",
      "C：正確答案。",
      "D：容易脫水。"
    ]
  },

  {
    q: "久坐被稱為什麼？",
    options: [
      "新型態抽菸",
      "最佳休息",
      "健康象徵",
      "養生習慣"
    ],
    answer: 0,
    explain: [
      "A：正確答案。",
      "B：久坐會增加疾病。",
      "C：並非健康。",
      "D：不正確。"
    ]
  },

  {
    q: "核心肌群訓練最大的好處是？",
    options: [
      "讓頭髮變長",
      "改善體態與減少腰痠",
      "增加近視",
      "讓手指變長"
    ],
    answer: 1,
    explain: [
      "A：無關。",
      "B：正確答案。",
      "C：與視力無關。",
      "D：無關。"
    ]
  },

  {
    q: "發現有人昏倒時第一步應該？",
    options: [
      "先餵水",
      "確認環境安全",
      "翻找皮包",
      "用力搖晃"
    ],
    answer: 1,
    explain: [
      "A：可能造成嗆到。",
      "B：正確答案。",
      "C：不是第一步。",
      "D：可能造成傷害。"
    ]
  },

  {
    q: "燙傷第一步正確處理是？",
    options: [
      "塗牙膏",
      "冰敷",
      "流動冷水沖洗",
      "塗醬油"
    ],
    answer: 2,
    explain: [
      "A：錯誤偏方。",
      "B：過冰可能傷害皮膚。",
      "C：正確答案。",
      "D：不衛生。"
    ]
  },

  {
    q: "CPR按壓頻率應約每分鐘多少次？",
    options: [
      "30次",
      "60次",
      "100-120次",
      "200次"
    ],
    answer: 2,
    explain: [
      "A：太慢。",
      "B：仍不足。",
      "C：正確答案。",
      "D：過快。"
    ]
  },

  {
    q: "火災逃生時應採取什麼姿勢？",
    options: [
      "站著跑",
      "低姿勢爬行",
      "跳躍前進",
      "搭電梯"
    ],
    answer: 1,
    explain: [
      "A：容易吸入濃煙。",
      "B：正確答案。",
      "C：危險。",
      "D：火災不可搭電梯。"
    ]
  },

  {
    q: "AED最大的特色是？",
    options: [
      "只有醫生能用",
      "有語音引導",
      "可以打針",
      "只能醫院使用"
    ],
    answer: 1,
    explain: [
      "A：一般人也能使用。",
      "B：正確答案。",
      "C：AED不是打針工具。",
      "D：公共場所也有。"
    ]
  }
];

const mediumQuestions = easyQuestions;
const hardQuestions = easyQuestions;

function getQuestionSet() {
  if (currentLevel === "easy") return easyQuestions;
  if (currentLevel === "medium") return mediumQuestions;
  if (currentLevel === "hard") return hardQuestions;
  return easyQuestions;
}

function updateQuizProgress() {
  const questionSet = getQuestionSet();
  const progress = document.getElementById("quiz-progress");

  if (progress) {
    progress.innerText = `🧠 今日挑戰：${quizScore} / ${questionSet.length} 題`;
  }
}

function loadQuestion() {
  answered = false;
  const questionSet = getQuestionSet();
  const q = questionSet[quizIndex];

  const result = document.getElementById("quiz-result");
  const question = document.getElementById("quiz-question");
  const options = document.getElementById("quiz-options");

  if (!result || !question || !options) return;

  result.innerHTML = "";

  question.innerHTML =
    `<strong>${quizIndex + 1}. ${q.q}</strong>`;

  options.innerHTML = q.options.map((opt, i) => {
    return `<button class="quiz-option" onclick="checkAnswer(${i})">${opt}</button>`;
  }).join("");
}

function checkAnswer(choice) {
  if (answered) return;

  answered = true;
  const questionSet = getQuestionSet();
  const q = questionSet[quizIndex];

  const result = document.getElementById("quiz-result");

  if (!result) return;

  if (choice === q.answer) {
    quizScore++;
    result.innerHTML = "答對了 ✅";
  }

  else {
    result.innerHTML =
      `答錯了 ❌<br>正確答案：✅ ${q.options[q.answer]}`;
  }

  updateQuizProgress();
}

function nextQuestion() {
  quizIndex++;
  const questionSet = getQuestionSet();

  const result = document.getElementById("quiz-result");
  const question = document.getElementById("quiz-question");
  const options = document.getElementById("quiz-options");

  if (!result || !question || !options) return;

  if (quizIndex >= questionSet.length) {
    result.innerHTML =
      `🎉 測驗完成！分數：${quizScore} / ${questionSet.length}`;

    question.innerHTML = "";
    options.innerHTML = "";
    return;
  }

  loadQuestion();
}

/* ===== SOS ===== */

function call119() {
  window.location.href = "tel:119";
}

function findHospital() {
  window.open("https://www.google.com/maps/search/附近醫院", "_blank");
}

function findER() {
  window.open("https://www.google.com/maps/search/附近急診", "_blank");
}

/* ===== 情緒互動功能 ===== */

const moodMessages = {

  "😊 心情愉悅": [
    "今天的你好像發著光 ✨",
    "能開心地過一天，本身就是很棒的事。",
    "請繼續保持這份溫柔與快樂。",
    "你的笑容值得被世界收藏。",
    "平凡的一天，也能因為好心情而閃閃發亮。"
  ],

  "😐 壓力很大": [
    "辛苦了，你已經很努力了。",
    "不是所有事情都要一次做好。",
    "偶爾停下來，也是一種前進。",
    "今天先撐到這裡就很棒了。",
    "別忘了，你也需要被照顧。"
  ],

  "😣 心情煩躁": [
    "情緒不是錯，只是你太累了。",
    "先深呼吸一下，慢慢來。",
    "有些事情，不需要立刻有答案。",
    "你可以不完美，但依然值得被喜歡。",
    "今天的不順，不代表永遠都會這樣。"
  ],

  "😴 感到疲累": [
    "休息不是偷懶，是恢復能量。",
    "你不用一直很堅強。",
    "今天先好好睡一覺吧。",
    "累的時候，就讓自己慢一點。",
    "撐到現在的你真的很不容易。"
  ],

  "😢 需要抱抱": [
    "抱抱你 🤍",
    "你不是一個人。",
    "難過的時候，也可以被溫柔接住。",
    "今天先不要責怪自己。",
    "願你被世界溫柔對待。"
  ],

  "💪 活力滿滿": [
    "今天的你充滿能量！",
    "保持這份熱情往前走吧。",
    "你的努力正在發光。",
    "今天很適合完成想做的事。",
    "充滿活力的你真的很耀眼。"
  ],

  "😌 放鬆平靜": [
    "平靜，也是很珍貴的幸福。",
    "願今天的你，好好享受安穩。",
    "慢慢生活，也很好。",
    "現在的節奏，很剛好。",
    "願你今天擁有柔軟的心情。"
  ],

  "😡 有點生氣": [
    "生氣沒關係，但別讓情緒傷害自己。",
    "先冷靜一下，你值得更平靜。",
    "有時候，沉默比爭吵更有力量。",
    "今天的情緒，辛苦你承受了。",
    "把怒氣放下，會輕鬆很多。"
  ],

  "😵 精神不佳": [
    "今天就先慢慢來吧。",
    "不舒服的時候更要照顧自己。",
    "休息一下，不需要硬撐。",
    "你已經做得很好了。",
    "先照顧好自己，其他再慢慢來。"
  ],

  "🥳 開心興奮": [
    "今天一定有很棒的事情吧！",
    "你的快樂很有感染力 ✨",
    "願這份開心延續一整天。",
    "把今天的幸福偷偷收藏起來。",
    "快樂的你真的很可愛。"
  ]
};

function selectMood(btn) {
  document.querySelectorAll(".mood-btn").forEach(b => {
    b.classList.remove("active");
  });

  btn.classList.add("active");

  selectedMood = btn.innerText.trim();

  const popupQuestion = document.getElementById("popup-question");
  const moodPopup = document.getElementById("mood-popup");

  if (popupQuestion && moodPopup) {
    popupQuestion.innerHTML =
      `你今天是「${selectedMood}」呀！<br><br>
       是不是遇到什麼特別的事情呢？`;

    moodPopup.classList.remove("hidden");
  }
}

function closeMoodPopup() {
  const moodPopup = document.getElementById("mood-popup");

  if (moodPopup) {
    moodPopup.classList.add("hidden");
  }
}

function showMoodMessage() {
  closeMoodPopup();

  const randomText = getRandomMoodMessage(selectedMood);

  const popupMessage = document.getElementById("popup-message");
  const messagePopup = document.getElementById("message-popup");

  if (popupMessage && messagePopup) {
    popupMessage.innerHTML = randomText;
    messagePopup.classList.remove("hidden");
  }
}

function getRandomMoodMessage(mood) {
  const messages = moodMessages[mood];

  if (!messages) {
    return "今天也要好好照顧自己 🤍";
  }

  return messages[
    Math.floor(Math.random() * messages.length)
  ];
}

function closeMessagePopup() {
  const messagePopup = document.getElementById("message-popup");

  if (messagePopup) {
    messagePopup.classList.add("hidden");
  }
}

function showEmergencyPopup(messages) {
  const emergencyMessage = document.getElementById("emergency-message");
  const emergencyPopup = document.getElementById("emergency-popup");

  if (emergencyMessage && emergencyPopup) {
    emergencyMessage.innerHTML = messages.join("<br>");
    emergencyPopup.classList.remove("hidden");
  }
}

function closeEmergencyPopup() {
  const emergencyPopup = document.getElementById("emergency-popup");

  if (emergencyPopup) {
    emergencyPopup.classList.add("hidden");
  }
}

function emergencyCall119() {
  window.location.href = "tel:119";
}

/* ===== 圓餅圖 ===== */

function selectMetric(metric) {
  selectedMetric = metric;

  const pieResult = document.getElementById("pie-result");

  if (pieResult) {
    pieResult.innerHTML =
      `已選擇：${getMetricName(metric)}，請選擇今日分析或本月分析。`;
  }
}

function getMetricName(metric) {
  const names = {
    bmi: "BMI",
    systolic: "收縮壓",
    diastolic: "舒張壓",
    pulse: "脈搏",
    chest: "胸圍",
    waist: "腰圍",
    hip: "臀圍"
  };

  return names[metric] || metric;
}

function classifyMetric(metric, value) {
  value = Number(value);

  if (metric === "bmi") {
    if (value < 18.5 || value >= 24) return "warning";
    return "normal";
  }

  if (metric === "systolic") {
    if (value >= 180 || value <= 90) return "danger";
    if (value >= 140) return "warning";
    return "normal";
  }

  if (metric === "diastolic") {
    if (value >= 120 || value <= 50) return "danger";
    if (value >= 90 || value <= 60) return "warning";
    return "normal";
  }

  if (metric === "pulse") {
    if (value >= 140 || value <= 40) return "danger";
    if (value > 100 || value < 50) return "warning";
    return "normal";
  }

  if (metric === "waist") {
    if (value >= 90) return "warning";
    return "normal";
  }

  if (metric === "chest" || metric === "hip") {
    return "normal";
  }

  return "normal";
}

function drawMetricPie(type) {
  const canvas = document.getElementById("health-pie");

  if (!canvas) {
    alert("找不到圓餅圖畫布");
    return;
  }

  const ctx = canvas.getContext("2d");

  const history = JSON.parse(localStorage.getItem("healthHistory")) || [];

  let records = [];

  if (type === "today") {
    const today = new Date().toISOString().slice(0, 10);
    records = history.filter(item => item.date === today);
  }

  else {
    const month = new Date().toISOString().slice(0, 7);
    records = history.filter(item => item.date.startsWith(month));
  }

  let normal = 0;
  let warning = 0;
  let danger = 0;

  records.forEach(item => {
    const value = item[selectedMetric];

    if (!value) return;

    const result = classifyMetric(selectedMetric, value);

    if (result === "normal") normal++;
    if (result === "warning") warning++;
    if (result === "danger") danger++;
  });

  const total = normal + warning + danger;

  ctx.clearRect(0, 0, 320, 320);

  const pieResult = document.getElementById("pie-result");

  if (total === 0) {
    if (pieResult) {
      pieResult.innerHTML = "目前沒有足夠資料。";
    }
    return;
  }

  const values = [normal, warning, danger];
  const colors = ["#8FA27A", "#D9B56D", "#D86A6A"];

  let start = -Math.PI / 2;

  values.forEach((value, index) => {
    const angle = (value / total) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(160, 160);
    ctx.arc(160, 160, 120, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = colors[index];
    ctx.fill();

    start += angle;
  });

  let valueText = "";

  if (type === "today") {
    const latest = records[records.length - 1];
    valueText = `今日數值：${latest[selectedMetric]}`;
  }

  else {
    const values = records
      .map(item => item[selectedMetric])
      .filter(v => v !== "" && v !== undefined);

    valueText = `本月紀錄數值：${values.join("、")}`;
  }

  if (pieResult) {
    pieResult.innerHTML =
      `${getMetricName(selectedMetric)}｜${type === "today" ? "今日分析" : "本月分析"}<br>
       ${valueText}<br><br>
       🟢 正常：${normal} 筆<br>
       🟡 需注意：${warning} 筆<br>
       🔴 危險：${danger} 筆`;
  }
}

/* ===== 衛教內容 ===== */

function showEdu(type) {
  showPage("edu-page");

  const edu = document.getElementById("edu-result");

  if (!edu) {
    alert("找不到衛教內容區塊 edu-result");
    return;
  }

  const content = {

    height: `
      <div class="report-section">
        <h3>🏥 掌握身高的健康密碼：從生長發育到防老抗衰</h3>

        <h4>一、身高發展的核心關鍵</h4>
        <ul>
          <li><b>遺傳與後天比例：</b>遺傳約影響 70%，後天的營養、睡眠、運動約影響 30%。</li>
          <li><b>健康指標意義：</b>身高是孩子發育的觀察指標，也是成年人骨骼強度與老化狀態的重要線索。</li>
          <li><b>數據連動性：</b>身高會與體重、BMI、腰圍、三圍一起評估代謝風險與慢性病風險。</li>
        </ul>

        <h4>二、兒童與青少年的成長黃金期</h4>
        <ul>
          <li>出生 1–6 個月：每年約可長高 18–22 公分。</li>
          <li>6–12 個月：每年約 14–18 公分。</li>
          <li>1 歲：約 11 公分／年。</li>
          <li>2 歲：約 8 公分／年。</li>
          <li>3 歲：約 7 公分／年。</li>
          <li>國小學齡兒童青春期前：每年約 5–6 公分。</li>
          <li>青春期：每年約 6–12 公分。</li>
          <li><b>警訊：</b>若生長曲線低於第 3 百分位，或年度增長不足 4 公分，建議就醫評估。</li>
        </ul>

        <h4>三、影響身高的四大後天因素</h4>
        <ul>
          <li><b>減少疾病干擾：</b>過敏、反覆感冒、睡眠品質差，都可能影響身體修復與生長。</li>
          <li><b>黃金睡眠時間：</b>建議晚間 10 點前入睡，幫助生長激素分泌。</li>
          <li><b>均衡足夠營養：</b>攝取蛋白質、鈣質、維生素 D、維生素 A、維生素 C、鐵、鎂、鋅。</li>
          <li><b>建議食物：</b>牛奶、豆製品、魚、蛋、瘦肉、小魚乾、黑芝麻、紫菜、牡蠣等。</li>
          <li><b>規律跳動運動：</b>跳繩、跑步、籃球等跳躍運動可刺激骨骼發展。</li>
        </ul>

        <h4>四、成年人身高的防縮警訊</h4>
        <ul>
          <li>成年人應建立自己的身高基準值，觀察老化與骨骼變化。</li>
          <li>若比年輕時矮超過 4 公分，或一年內變矮超過 2 公分，需注意骨質疏鬆或脊椎壓迫性骨折。</li>
          <li>腰圍應小於身高的一半，腰高比建議小於 0.5。</li>
        </ul>

        <h4>五、正確測量身高</h4>
        <ul>
          <li>脫鞋測量。</li>
          <li>後腳跟、臀部、肩胛骨三點貼牆。</li>
          <li>眼睛平視前方，頭部保持水平。</li>
          <li>固定時間測量，才能比較長期變化。</li>
        </ul>
      </div>
    `,

    blood: `
      <div class="report-section">
        <h3>🩺 血壓衛教：保護心臟與血管的重要防線</h3>

        <h4>一、認識血壓指標與分級</h4>
        <ul>
          <li><b>正常：</b>收縮壓 ＜120 且舒張壓 ＜80 mmHg。</li>
          <li><b>前期高血壓：</b>收縮壓 120–139 或舒張壓 80–89 mmHg。</li>
          <li><b>第一級高血壓：</b>收縮壓 140–159 或舒張壓 90–99 mmHg。</li>
          <li><b>第二級高血壓：</b>收縮壓 ≧160 或舒張壓 ≧100 mmHg。</li>
          <li>高血壓常沒有明顯症狀，但長期控制不佳可能造成中風、心臟衰竭、腎臟病與視力障礙。</li>
        </ul>

        <h4>二、正確量測血壓</h4>
        <ul>
          <li>量測前 30 分鐘避免運動、吃飯、抽菸、喝酒、咖啡或濃茶。</li>
          <li>量測前先安靜休息 5–10 分鐘。</li>
          <li>測量時不要說話，也不要翹腳。</li>
          <li>採坐姿，雙腳平放地板。</li>
          <li>手臂要有支撐，並與心臟同高。</li>
          <li>壓脈帶鬆緊以可塞入兩根手指為原則。</li>
          <li>第一次可左右手都量，之後固定量較高的那一側。</li>
        </ul>

        <h4>三、遠離高血壓的二減二多</h4>
        <ul>
          <li><b>減鹽：</b>少吃醃漬、燻製、加工食品、罐頭與高鈉調味料。</li>
          <li><b>減重：</b>維持理想體重，男性腰圍小於 90 公分，女性小於 80 公分。</li>
          <li><b>多運動：</b>散步、體操、太極拳、爬樓梯、做家事都能增加活動量。</li>
          <li><b>多量血壓：</b>定期量測並記錄，方便觀察生活習慣調整後的變化。</li>
        </ul>

        <h4>四、飲食建議</h4>
        <ul>
          <li><b>建議食用：</b>低脂奶、新鮮肉魚蛋豆、新鮮蔬菜、水果、全穀雜糧。</li>
          <li><b>避免食用：</b>培根、香腸、肉丸、泡麵、鹹餅乾、炸物、濃茶、酒精與辛辣刺激物。</li>
        </ul>

        <h4>五、居家防護注意事項</h4>
        <ul>
          <li>預防便秘，避免解便時過度用力。</li>
          <li>洗澡水溫不要過燙。</li>
          <li>保持規律作息，不熬夜。</li>
          <li>保持心情穩定，避免情緒過度起伏。</li>
          <li>不可因為感覺好轉就自行停藥，需定期回診追蹤。</li>
        </ul>
      </div>
    `,

    pulse: `
<div class="report-section">

<h3>❤️ 脈搏衛教：聽懂心臟跳動的健康語言</h3>

<p>
脈搏代表心臟收縮後推送血液時產生的血管波動，
能反映心臟節律與循環狀態。
許多人量血壓時忽略脈搏，但其實脈搏異常往往是心血管疾病的重要警訊。
</p>

<h4>一、脈搏與心血管疾病的關聯</h4>

<ul>
<li>高血壓患者常伴隨心悸、胸悶、疲倦等症狀。</li>

<li>若血壓長期控制不佳，可能造成心臟衰竭、心肌梗塞或冠狀動脈疾病。</li>

<li>異常脈搏可能與頭暈、冒汗、視力模糊、頭痛同時出現。</li>
</ul>

<h4>二、異常脈搏警訊</h4>

<ul>
<li>長期心跳過快或過慢。</li>

<li>心跳忽快忽慢、感覺漏拍。</li>

<li>若伴隨胸痛、頭暈、疲倦，應立即就醫。</li>
</ul>

<h4>三、正確測量方式</h4>

<ul>
<li>測量前休息 5–10 分鐘。</li>

<li>30 分鐘內避免咖啡、茶、酒精與抽菸。</li>

<li>坐姿測量，雙腳平放地板。</li>

<li>測量時不可說話。</li>
</ul>

<h4>四、維持穩定脈搏的方法</h4>

<ul>
<li>規律運動：散步、太極拳、體操。</li>

<li>避免熬夜與過度壓力。</li>

<li>減少濃茶、咖啡、酒精與刺激性食物。</li>

<li>保持情緒穩定與規律作息。</li>
</ul>

<h4>五、正常參考值</h4>

<ul>
<li>一般成年人安靜脈搏約 60–100 次／分鐘。</li>

<li>若長期異常或節律混亂，建議盡快就醫檢查。</li>
</ul>

</div>
`,

size: `
<div class="report-section">

<h3>📐 三圍衛教：內臟脂肪與代謝風險監控</h3>

<p>
腰圍比體重更能反映內臟脂肪堆積狀況，
也是代謝症候群與心血管疾病的重要警訊。
</p>

<h4>一、理想腰圍與體位標準</h4>

<ul>
<li>男性腰圍建議小於 90 公分。</li>

<li>女性腰圍建議小於 80 公分。</li>

<li>BMI 建議維持在 18.5–24。</li>

<li>腰圍最好小於身高的一半（腰高比 < 0.5）。</li>
</ul>

<h4>二、內臟脂肪的風險</h4>

<ul>
<li>腰圍過高會增加高血壓、中風、糖尿病與心臟病風險。</li>

<li>即使體重正常，只要腰圍過高仍屬高風險族群。</li>
</ul>

<h4>三、飲食控制原則</h4>

<ul>
<li>採低鹽、低油、高纖飲食。</li>

<li>減少香腸、火腿、罐頭、泡麵等高鈉食品。</li>

<li>少喝含糖飲料與高熱量加工食品。</li>

<li>多吃蔬菜、水果與天然食材。</li>
</ul>

<h4>四、改善腰圍的方法</h4>

<ul>
<li>規律有氧運動：散步、跳舞、慢跑、太極拳。</li>

<li>利用生活空檔增加活動量。</li>

<li>避免久坐與熬夜。</li>

<li>維持規律睡眠與正常作息。</li>
</ul>

</div>
`,

 mood: `
<div class="report-section">

<h3>😊 心情衛教：身心平衡是穩定的良藥</h3>

<p>
心理狀態與生理健康緊密相關，
壓力會影響血壓、脈搏、睡眠與免疫系統，
因此情緒管理也是健康管理的重要核心。
</p>

<h4>一、壓力與慢性病的關聯</h4>

<ul>
<li>長期高壓會使血管收縮、心跳加快。</li>

<li>可能增加高血壓、中風、心臟病風險。</li>

<li>情緒波動也可能造成血壓劇烈變化。</li>
</ul>

<h4>二、情緒壓力警訊</h4>

<ul>
<li>早晨頭痛、頭暈、疲倦。</li>

<li>心悸、冒汗、視力模糊。</li>

<li>長期失眠、焦慮或情緒低落。</li>
</ul>

<h4>三、測量前的情緒管理</h4>

<ul>
<li>量血壓前先放鬆休息 5–10 分鐘。</li>

<li>測量前 30 分鐘避免咖啡、濃茶、酒精與抽菸。</li>

<li>測量時保持安靜，不要說話。</li>
</ul>

<h4>四、穩定情緒的生活守則</h4>

<ul>
<li>保持規律作息與充足睡眠。</li>

<li>避免熬夜與過度操勞。</li>

<li>可透過散步、音樂、深呼吸舒壓。</li>

<li>適度運動有助於穩定自律神經。</li>
</ul>

<h4>五、持續追蹤與照護</h4>

<ul>
<li>可每天記錄心情變化。</li>

<li>若長期焦慮、失眠或情緒低落，建議尋求專業協助。</li>

<li>不可因感覺放鬆就自行停藥。</li>
</ul>

</div>
`,
  };

  edu.innerHTML = content[type] || `
    <div class="report-section">
      <h3>📚 衛教內容</h3>
      <p>請選擇一個項目查看衛教內容。</p>
    </div>
  `;
}

function closeEdu() {
  const eduModal = document.getElementById("eduModal");

  if (eduModal) {
    eduModal.classList.add("hidden");
  }
}

function drawMetricLine(type) {
  const canvas = document.getElementById("health-line");

  if (!canvas) {
    alert("找不到折線圖畫布");
    return;
  }

  const ctx = canvas.getContext("2d");
  const history = JSON.parse(localStorage.getItem("healthHistory")) || [];

  let records = [];

  if (type === "today") {
    const today = new Date().toISOString().slice(0, 10);
    records = history.filter(item => item.date === today);
  } else {
    const month = new Date().toISOString().slice(0, 7);
    records = history.filter(item => item.date.startsWith(month));
  }

  records = records.filter(item => {
    return item[selectedMetric] !== "" &&
           item[selectedMetric] !== undefined &&
           !isNaN(Number(item[selectedMetric]));
  });

  const resultBox = document.getElementById("line-result");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (records.length === 0) {
    if (resultBox) {
      resultBox.innerHTML = "目前沒有足夠資料可以繪製折線圖。";
    }
    return;
  }

  const values = records.map(item => Number(item[selectedMetric]));
  const labels = records.map((item, index) => {
    return type === "today" ? `第 ${index + 1} 筆` : item.date.slice(5);
  });

  const padding = 55;
  const chartWidth = canvas.width - padding * 2;
  const chartHeight = canvas.height - padding * 2;

  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);

  const range = maxValue - minValue || 1;

  function getX(index) {
    if (values.length === 1) {
      return padding + chartWidth / 2;
    }
    return padding + (index / (values.length - 1)) * chartWidth;
  }

  function getY(value) {
    return padding + chartHeight - ((value - minValue) / range) * chartHeight;
  }

  ctx.lineWidth = 2;
  ctx.strokeStyle = "#d8c3aa";

  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, padding + chartHeight);
  ctx.lineTo(padding + chartWidth, padding + chartHeight);
  ctx.stroke();

  ctx.fillStyle = "#6b4f3b";
  ctx.font = "14px Microsoft JhengHei";
  ctx.fillText(maxValue, 12, padding + 5);
  ctx.fillText(minValue, 12, padding + chartHeight);

  ctx.beginPath();
  values.forEach((value, index) => {
    const x = getX(index);
    const y = getY(value);

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.strokeStyle = "#8b6f5a";
  ctx.lineWidth = 4;
  ctx.stroke();

  values.forEach((value, index) => {
    const x = getX(index);
    const y = getY(value);

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#8b6f5a";
    ctx.fill();

    ctx.fillStyle = "#5c4635";
    ctx.font = "13px Microsoft JhengHei";
    ctx.fillText(value, x - 10, y - 12);

    ctx.fillText(labels[index], x - 18, padding + chartHeight + 25);
  });

  if (resultBox) {
    resultBox.innerHTML =
      `${getMetricName(selectedMetric)}｜${type === "today" ? "今日折線分析" : "本月折線分析"}<br>
       紀錄數值：${values.join("、")}`;
  }
}