#!/usr/bin/env node
/**
 * Build the "高性价比人生指南" column data from the parsed corpus.
 * Input:  scripts/htlb_entries.json  (614 parsed entries)
 * Output: public/data/guide.json     (sectioned column data for the /guide page)
 */
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const ROOT = path.join(path.dirname(url.fileURLToPath(import.meta.url)), "..");

const SEC_LABELS = {
  "01-不要早死": ["长寿与意外", "不花钱降低早死概率的硬核事"],
  "02-不要慢慢死": ["慢病与习惯", "烟酒糖油熬夜久坐，折寿账算清楚"],
  "03-不要浪费精力": ["精力管理", "对抗打断与精神内耗"],
  "04-不要浪费时间": ["时间管理", "少做无收益的事"],
  "05-不要浪费钱": ["理财防坑", "别被利息费率和骗局吃掉"],
  "06-反面清单": ["智商税", "这些钱可以直接不花"],
  "07-没钱的时候怎么活": ["失业兜底", "没钱时能领什么去哪求助"],
  "08-别把自己搭进去": ["刑事红线", "一步走错人生改写的事"],
  "09-普通人容易踩的法律红线": ["民事红线", "担保借贷签字之前先看这"],
  "10-恋爱和结婚划不划算": ["恋爱婚育", "算清楚再往前走"],
  "11-程序员红线": ["技术人红线", "外挂爬虫删库竞业"],
  "12-创业与做生意": ["创业风险", "本钱担保主体与税务"],
  "13-紧急情况": ["急救", "心脏骤停大出血窒息的黄金时间"],
  "14-账号与信息安全": ["信息安全", "账号密码与诈骗防线"],
  "15-租房与买房": ["住", "租买房的坑与谈判"],
  "16-得了慢性病之后怎么活": ["慢病共存", "确诊之后的正确姿势"],
  "17-家里有老人": ["老人", "防跌倒防诈骗与就医"],
  "18-养孩子划不划算": ["生育决策", "算清成本再决定"],
  "19-在职离职和工伤": ["职场工伤", "离职赔偿与工伤认定"],
  "20-刚出生的孩子怎么带": ["新生儿", "头三个月最要紧的事"],
  "21-出国旅行与境外安全": ["境外", "出境前的准备与底线"],
  "22-怎么放松": ["放松", "真放松与假放松的区别"],
  "23-学什么技能划算": ["技能投资", "按回报率选技能"],
  "24-看病": ["看病", "挂号检查与第二意见"],
  "25-人走了以后要办什么": ["身后事", "亲属离世后的流程"],
  "26-做一个网站或平台": ["做网站", "备案与合规最小集"],
  "27-怀孕和生产": ["孕产", "产检与生产方式决策"],
  "28-别为了外形把身体搞坏": ["外形健康", "减肥医美的代价"],
  "29-遭遇重大打击之后": ["心理重建", "重大打击后的求助路径"],
  "30-上学以后的孩子": ["学龄孩子", "校园与成长关键点"],
  "31-十八岁之后有哪几条路": ["成年选择", "升学就业与独立"],
  "32-出国留学": ["留学", "费用风险与替代路径"],
  "33-残疾之后怎么活": ["残疾支持", "补贴辅具与就业"],
};

const entries = JSON.parse(
  fs.readFileSync(path.join(ROOT, "scripts/htlb_entries.json"), "utf8")
);

// order sections by numeric prefix
const order = (k) => parseInt(k.slice(0, 2), 10);
const secNames = [...new Set(entries.map((e) => e.sec))].sort((a, b) => order(a) - order(b));

const sections = secNames.map((k) => {
  const [label, desc] = SEC_LABELS[k] || [k.replace(/^\d+-/, ""), ""];
  return {
    key: k,
    label,
    desc,
    entries: entries
      .filter((e) => e.sec === k)
      .map((e) => ({
        n: e.num,
        t: e.title,
        p: e.plain,          // 说人话
        c: e.cost,           // 成本
        g: e.grade,          // A/B/C
        m: e.money,          // 钱=0/少/中/多
        w: e.will,           // 毅力=否/少/中/大
        gain: e.gain,        // 收益=大/中/小
      })),
  };
});

const total = sections.reduce((s, x) => s + x.entries.length, 0);
const elite = sections.reduce(
  (s, x) => s + x.entries.filter((e) => e.g === "A" && e.m !== "中" && e.m !== "多" && e.gain === "大").length,
  0
);

const out = {
  source: "HowToLiveBetter (eternity4719) — Unlicense",
  builtAt: new Date().toISOString().slice(0, 10),
  total,
  elite,
  sections,
};
fs.writeFileSync(path.join(ROOT, "public/data/guide.json"), JSON.stringify(out));
console.log(`guide.json: ${total} entries in ${sections.length} sections | elite: ${elite} | ${(fs.statSync(path.join(ROOT, "public/data/guide.json")).size / 1024).toFixed(0)} KB`);
