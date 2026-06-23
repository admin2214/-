import type { AnimationType } from '../types/emotion.js'

/** 所有情绪交互文案集中定义 */

// ─────────────────── 首次使用 ───────────────────

/** 首次使用 — 姓名输入提示 */
export const FIRST_VISIT_NAME_PROMPT = {
  modalTitle: '欢迎来到送你一朵小红花 🌸',
  modalBody:
    '输入您的姓名或昵称，只是为了告诉您——\n当您从现在开始，在努力的这条路上，\n您将不再是一个人，我会一直陪着您！\n\n您的信息完全保存在本地，绝对安全。',
  inputPlaceholder: '在这里写下你的名字或昵称吧~',
  buttonText: '嗯！一起加油吧 💪',
}

/** 首次使用 — 考试时间设置 */
export const FIRST_VISIT_EXAM_TIME = {
  modalTitle: '告诉我你的考试时间 📅',
  modalBody: '设置你的考试时间，我会在合适的时候，给你特别的鼓励和陪伴~\n请按照北京时间（UTC+8）设置哦~',
  buttonText: '设置好了！',
}

// ─────────────────── 每日时间场景 ───────────────────

/** 深夜学习 (23:00-05:00) */
export const LATE_NIGHT_STUDY = {
  modalTitle: '夜深了，该休息啦~ 🌙',
  modalBody: (name: string) =>
    `${name}，已经很晚了呢。\n夜晚的努力特别动人，\n但身体也需要温柔的对待。\n先睡吧，明天精神饱满地继续~ 🌸`,
  buttonText: '好的，晚安啦~ 🌙',
}

/** 清晨 (05:00-07:00) */
export const EARLY_MORNING = {
  modalTitle: '清晨的第一缕光 ☀️',
  modalBody: (name: string) =>
    `${name}，起得真早！\n清晨的思路最清晰，\n这时候学习的效果特别好~\n先喝杯水，慢慢来 🌱`,
  buttonText: '早安！开始学习~ ☀️',
}

/** 每日首次问候 (07:00-23:00，分三时段) */
export const DAILY_FIRST_VISIT = {
  morning: {
    modalTitle: '早上好呀~ ☀️',
    modalBody: (name: string) =>
      `${name}，新的一天开始啦！\n今天的你，比昨天又厉害了一点点~\n一起加油吧 💪🌸`,
    buttonText: '开始今天的学习！',
  },
  afternoon: {
    modalTitle: '下午好~ 🌱',
    modalBody: (name: string) =>
      `${name}，下午是巩固知识的好时候！\n每刷一道题，都是在给未来铺路~\n累了就歇一歇，不着急 🌸`,
    buttonText: '继续加油~',
  },
  evening: {
    modalTitle: '晚上好~ 🌙',
    modalBody: (name: string) =>
      `${name}，晚上的时光也很宝贵。\n不过别忘了，休息也是学习的一部分哦~\n今天你也很努力了 🌸`,
    buttonText: '嗯！我知道啦~',
  },
}

// ─────────────────── 考试相关 ───────────────────

/** 考前晚鼓励 */
export const PRE_EXAM_NIGHT = {
  modalTitle: '已经很晚啦~ 🌙',
  modalBody: (name: string) =>
    `${name}，明天就要考试啦！\n已经很晚了，该休息啦～\n养足精神，明天才能发挥最好的状态哦！\n送你一朵小红花，今天你已经很棒了 🌸`,
  buttonText: '好的，去休息啦~',
}

/** 考当天早上鼓励 */
export const EXAM_MORNING_ENCOURAGE = {
  modalTitle: '今天就是你的大日子！ ☀️',
  modalBody: (name: string) =>
    `${name}，今天就是你的大日子！\n不要紧张，你已经准备好了！\n深呼吸，相信自己，你一定可以的！\n等你考完回来，我在这里等你！💪🌸`,
  buttonText: '谢谢！我准备好了！',
}

/** 考当天小红花 */
export const EXAM_DAY_FLOWER = {
  overlayText: '送你一朵小红花 🌸',
}

// ─────────────────── 考试倒计时 ───────────────────

/** 倒计时 7 天 */
export const EXAM_COUNTDOWN_7D = {
  modalTitle: '还有一周！ 💪',
  modalBody: (name: string) =>
    `${name}，距离考试还有整整一周~\n时间刚刚好，不早也不晚，\n现在开始系统复习，每一天都有意义！\n我会一直陪着你的 🌸`,
  buttonText: '加油！最后一周！',
}

/** 倒计时 3 天 */
export const EXAM_COUNTDOWN_3D = {
  modalTitle: '倒计时三天！ 🎯',
  modalBody: (name: string) =>
    `${name}，还有三天啦~\n别慌，你已经准备得很充分了！\n把错题再看一遍，稳稳地走~\n三天后就是你的舞台 🌸💪`,
  buttonText: '好的，我稳住！',
}

/** 倒计时 1 天 */
export const EXAM_COUNTDOWN_1D = {
  modalTitle: '就是明天！ 🌟',
  modalBody: (name: string) =>
    `${name}，明天就是你闪闪发光的日子！\n今天早点休息，把文具准备好，\n你已经很棒了，明天也一样~\n送你一朵小红花，提前祝你顺利 🌸`,
  buttonText: '谢谢！我准备好啦！',
}

// ─────────────────── 考后关怀 ───────────────────

/** 考后关怀 (考试后 1-3 天) */
export const POST_EXAM_CARE = {
  modalTitle: '辛苦啦~ 🌸',
  modalBody: (name: string) =>
    `${name}，考试结束啦！\n不管结果如何，这段努力的日子，\n都值得一朵小红花。\n好好休息，去做点喜欢的事吧~\n你已经很棒了 🌸🎉`,
  buttonText: '谢谢你陪我~',
}

// ─────────────────── 答题反馈 ───────────────────

/** 答题情绪反馈 — 答对 */
export const CORRECT_MESSAGES: Record<number, string> = {
  1: '答对啦！继续保持~ 🌟',
  2: '又对一道！手感越来越好了~ 🌸',
  3: '连对 3 题！你是最棒的！ 🎉',
  5: '连对 5 题！势不可挡！ 🔥',
  10: '连对 10 题！！学霸本霸！ 🏆',
  20: '连对 20 题！你已经进入心流状态了 🌊🌸',
}

/** 答题情绪反馈 — 答错 */
export const WRONG_MESSAGES: Record<number, string> = {
  1: '没关系，记住这道题就进步了！💪',
  3: '这道题有点调皮，再做一次一定能拿下！',
  5: '别灰心，错题是成长的脚印~ 👣',
  7: '深呼吸，换一换思维，下一道一定行 🌱',
}

// ─────────────────── 学习时长提醒 ───────────────────

/** 连续刷题提醒 */
export const STUDY_REMINDER: Record<number, { message: string; animation: AnimationType }> = {
  30: {
    message: '已经专注学习 30 分钟了~ 喝口水，伸个懒腰吧 ☕🌸',
    animation: 'bounce',
  },
  60: {
    message: '整整一小时了！太棒了~ 起来走一走，看看窗外吧 🌿💪',
    animation: 'sparkle',
  },
}

// ─────────────────── 每日里程碑 ───────────────────

/** 今日里程碑 */
export const DAILY_MILESTONE: Record<number, { message: string; animation: AnimationType }> = {
  50: {
    message: '今天已经答对 50 题了！超额完成目标！🌸🎉',
    animation: 'confetti',
  },
  100: {
    message: '今日破百！你就是今天的刷题王者！👑🌸',
    animation: 'confetti',
  },
}

// ─────────────────── 随机鼓励 ───────────────────

/** 默认鼓励文案（随机选取） */
export const RANDOM_ENCOURAGEMENTS = [
  '每一步都算数，继续加油~ 🌸',
  '今天的努力，是明天的底气！',
  '做错的题，都是未来的分数！',
  '你的坚持，终将美好 ✨',
  '刷一题，就离目标近一步！',
  '你认真思考的样子，一定很好看~ 🌸',
  '每道错题都在悄悄帮你变强 ✨',
  '学习不是比赛，慢慢来比较快 🌱',
  '对自己温柔一点，你已经做得很好了 💕',
  '有我在呢，你不是一个人 🌸',
]
