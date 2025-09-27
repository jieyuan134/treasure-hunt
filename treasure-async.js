// treasure-async.js  
// 基于你上传的 treasure.js 改写并扩展为 async/await + 动画与新情节（前端全部模拟）  

class TreasureMap {  
  static wait(ms) {  
    return new Promise(res => setTimeout(res, ms));  
  }  

  static async getInitialClue() {  
    await this.wait(800);  
    return "在古老的图书馆里找到了第一个线索...";  
  }  

  static async decodeAncientScript(clue) {  
    await this.wait(1200);  
    if (!clue) throw new Error("没有线索可以解码!");  
    // 随机出现支线线索  
    const side = Math.random() < 0.4  
      ? { sideClue: "发现了支线地图，可以选择支线探索" }  
      : null;  
    return { location: "古老的神庙", side };  
  }  

  static async searchTemple(location, difficulty = 0.5) {  
    // difficulty 影响守卫触发概率（越高越容易成功）  
    await this.wait(1500 + Math.floor(Math.random()*800));  
    const roll = Math.random();  
    if (roll > difficulty) {  
      throw new Error("糟糕!在神庙遇到了守卫!");  
    }  
    // 可能会有谜题或机关  
    const hasRiddle = Math.random() < 0.5;  
    return { found: "神秘箱子", hasRiddle };  
  }  

  static async solveRiddle() {  
    await this.wait(900);  
    const success = Math.random() < 0.7;  
    if (!success) return { ok: false, hint: "谜题未完全解开，需要另寻找线索" };  
    return { ok: true, reward: "稀有宝石×1" };  
  }  

  static async openTreasureBox() {  
    await this.wait(700);  
    const rare = Math.random() < 0.15;  
    return rare ? "恭喜!你找到了传说中的神秘王冠!" : "恭喜!你获得了一箱金币!";  
  }  

  // 支线小宝藏  
  static async exploreSideQuest() {  
    await this.wait(1000);  
    const success = Math.random() < 0.6;  
    return success ? "支线宝藏：古代护符" : "支线失败：迷路了，返回主线";  
  }  
}  

/* ---------------------  
   UI 与动画控制  
   --------------------- */  

const playerEl = document.getElementById('player');  
const logEl = document.getElementById('log');  
const startBtn = document.getElementById('startBtn');  
const resetBtn = document.getElementById('resetBtn');  

function log(text) {  
  const p = document.createElement('div');  
  p.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;  
  logEl.prepend(p);  
}  

function moveTo(x, y, ms = 1000) {  
  return new Promise(res => {  
    playerEl.style.transition = `transform ${ms}ms ease, top ${ms/2}ms ease`;  
    playerEl.style.transform = `translateX(${x}px)`;  
    playerEl.style.top = (y || 160) + 'px';  
    setTimeout(() => res(), ms + 50);  
  });  
}  

function shakePlayer() {  
  playerEl.classList.add('shake');  
  setTimeout(() => playerEl.classList.remove('shake'), 700);  
}  

function flashPlace(id) {  
  const el = document.getElementById(id);  
  if (!el) return;  
  el.classList.add('flash');  
  setTimeout(() => el.classList.remove('flash'), 900);  
}  

async function playHunt() {  
  startBtn.disabled = true;  
  resetBtn.disabled = true;  
  log("冒险开始！准备前往图书馆。");  

  try {  
    // 到图书馆  
    await moveTo(40, 120);  
    flashPlace('library');  
    const clue = await TreasureMap.getInitialClue();  
    log(clue);  

    // 解码  
    await moveTo(200, 120);  
    log("正在解码古文...");  
    const decode = await TreasureMap.decodeAncientScript(clue);  
    log("解码结果：宝藏位置 -> " + decode.location);  
    if (decode.side) {  
      log("出现支线提示：" + decode.side.sideClue);  
      // 呈现选择（简化为自动随机选择 50%）  
      const takeSide = Math.random() < 0.5;  
      if (takeSide) {  
        log("决定探索支线...");  
        await moveTo(300, 180);  
        flashPlace('side');  
        const sideRes = await TreasureMap.exploreSideQuest();  
        log("支线结果：" + sideRes);  
        // 支线成功提高后续成功率（模拟）  
        var bonusDifficulty = 0.7;  
      } else {  
        log("跳过支线，继续主线。");  
        var bonusDifficulty = 0.5;  
      }  
    } else {  
      var bonusDifficulty = 0.5;  
    }  

    // 前往神庙  
    log("前往神庙...");  
    await moveTo(520, 80);  
    flashPlace('temple');  

    // 天气随机影响（随机延迟与难度）  
    const storm = Math.random() < 0.25;  
    if (storm) {  
      log("突然下起了暴雨！行动变慢且守卫更警觉。");  
      await TreasureMap.wait(800);  
      bonusDifficulty -= 0.15;  
      shakePlayer();  
    }  

    // 搜索神庙  
    log("搜索神庙内部...");  
    const templeRes = await TreasureMap.searchTemple(decode.location, bonusDifficulty);  
    log("神庙内：" + templeRes.found);  

    // 若有谜题 -> 解谜  
    if (templeRes.hasRiddle) {  
      log("发现谜题！尝试解谜...");  
      const riddle = await TreasureMap.solveRiddle();  
      if (!riddle.ok) {  
        log("谜题未解：" + riddle.hint + "（继续寻找线索）");  
        // 降低成功率并回退寻找支线机会（简化）  
        await TreasureMap.wait(700);  
        const extra = await TreasureMap.solveRiddle();  
        if (!extra.ok) {  
          throw new Error("谜题失败，被守卫发现并驱逐！");  
        } else {  
          log("二次尝试成功，获得：" + extra.reward);  
        }  
      } else {  
        log("谜题解开，获得：" + riddle.reward);  
      }  
    }  

    // 接近箱子并打开  
    await moveTo(720, 160);  
    flashPlace('chest');  
    const treasure = await TreasureMap.openTreasureBox();  
    log(treasure);  

    log("寻宝成功，冒险结束！");  
  } catch (err) {  
  // 处理错误：记录日志并做动画提示
    log("任务失败: " + (err && err.message ? err.message : err));
    shakePlayer();
  } finally {
    // 无论成功或失败，都恢复按钮可用性
    startBtn.disabled = false;
    resetBtn.disabled = false;
  }
} // 结束 async function playHunt()

// 绑定按钮与初始化（确保在 DOM 加载后执行）
document.addEventListener('DOMContentLoaded', () => {
  // 重新获取元素（若脚本在 head 中提前执行，这保证元素能被找到）
  // 如果你把 script 放在 body 底部，上面的常量也能正常工作，但这里做一次保险的绑定。
  const start = document.getElementById('startBtn');
  const reset = document.getElementById('resetBtn');

  if (start) start.addEventListener('click', playHunt);
  if (reset) reset.addEventListener('click', () => {
    // 简单重置：清空日志，重置 player 位置和样式
    logEl.innerHTML = '';
    playerEl.style.transition = 'transform 300ms ease, top 150ms ease';
    playerEl.style.transform = 'translateX(0px)';
    playerEl.style.top = '160px';
    // 恢复按钮状态（以防）
    startBtn.disabled = false;
    resetBtn.disabled = false;
    log("页面已重置。");
  });
});