let answer = "";
let attempts = 0;
let lm1 = 10;
// 頁面載入後自動初始化遊戲
window.onload = initGame;

function initGame() {
  answer = generateAnswer();
  attempts = 0;
  document.getElementById("historyList").innerHTML = "";
  document.getElementById("message").innerText = "遊戲開始！請猜一個 3 位數字。";
  document.getElementById("lm").innerText = `剩餘次數：${lm1}`;
  document.getElementById("userGuess").value = "";
  console.log("答案是（除錯用）：", answer);
}

// 生成 3 個不重複的數字
function generateAnswer() {
  let digits = ["0","1","2","3","4","5","6","7","8","9"];
  let result = "";
  for (let i = 0; i < 3; i++) {
    let randomIndex = Math.floor(Math.random() * digits.length);
    result += digits[randomIndex];
    digits.splice(randomIndex, 1); // 拿掉已選過的數字
  }
  return result;
}

// 點擊「送出」按鈕的事件處理
document.getElementById("submitBtn").onclick = function() {
  let input = document.getElementById("userGuess").value;

  // 1. 輸入驗證：是否為 3 位數字
  if (input.length !== 3 || isNaN(input)) {
    alert("請輸入恰好 3 位數字！");
    return;
  }

  // 檢查是否有重複數字
  if (new Set(input).size !== 3) {
    alert("請輸入 3 位「不重複」的數字！");
    return;
  }

  attempts++;

  // 2. 判定 A 和 B
  let a = 0;
  let b = 0;

  for (let i = 0; i < 3; i++) {
    if (input[i] === answer[i]) {
      a++;
    } else if (answer.includes(input[i])) {
      b++;
    }
  }

  // 3. 顯示結果與加入歷史紀錄
  let resultText = `${a}A${b}B`;
  addHistory(input, resultText);

  // 4. 判斷勝負
  if (a === 3) {
    document.getElementById("message").innerText = `🎉 恭喜答對！你一共猜了 ${attempts} 次！`;
  } else {
    document.getElementById("message").innerText = `最新結果：${resultText}（第 ${attempts} 次）`;
  }

  document.getElementById("userGuess").value = "";
};

// 增加紀錄至列表
function addHistory(guess, result) {
  let ul = document.getElementById("historyList");
  let li = document.createElement("li");
  li.innerHTML = `第${attempts}次:<strong>${guess}</strong> <span>${result}</span>`;
  ul.prepend(li); // 最新紀錄在最上面
}

// 重新開始
document.getElementById("restartBtn").onclick = initGame;