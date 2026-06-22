/** 所有情绪交互文案集中定义 */

/** 首次使用 — 姓名输入提示 */
export const FIRST_VISIT_NAME_PROMPT = {
  modalTitle: '欢迎来到小花刷题 🌸',
  modalBody:
    '输入您的姓名或昵称，只是为了告诉您——\n当您从现在开始，在努力的这条路上，\n您将不再是一个人，我会一直陪着您！\n\n您的信息完全保存在本地，绝对安全。',
  inputPlaceholder: '在这里写下你的名字或昵称吧~',
  buttonText: '嗯！一起加油吧 💪',
}

/** 首次使用 — 考试时间设置 */
export const FIRST_VISIT_EXAM_TIME = {
  modalTitle: '告诉我你的考试时间 📅',
  modalBody: '设置你的考试时间，我会在合适的时候，给你特别的鼓励和陪伴~',
  buttonText: '设置好了！',
}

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

/** 答题情绪反馈 — 答对 */
export const CORRECT_MESSAGES: Record<number, string> = {
  1: '答对啦！继续保持~ 🌟',
  3: '连对 3 题！你是最棒的！ 🎉',
  5: '连对 5 题！势不可挡！ 🔥',
  10: '连对 10 题！！学霸本霸！ 🏆',
}

/** 答题情绪反馈 — 答错 */
export const WRONG_MESSAGES: Record<number, string> = {
  1: '没关系，记住这道题就进步了！💪',
  3: '这道题有点调皮，再做一次一定能拿下！',
  5: '别灰心，错题是成长的脚印~ 👣',
}

/** 连续刷题提醒 */
export const STUDY_REMINDER = {
  30: '你已经专注学习 30 分钟了，喝口水休息一下吧~ ☕',
  60: '整整一小时了！太厉害了！起来活动活动，看看远处~ 🌿',
}

/** 今日里程碑 */
export const DAILY_MILESTONE = {
  50: '今天已经答对 50 题了！超额完成目标！🌸',
  100: '今日破百！你就是刷题王者！👑',
}

/** 默认鼓励文案（随机选取） */
export const RANDOM_ENCOURAGEMENTS = [
  '每一步都算数，继续加油~ 🌸',
  '今天的努力，是明天的底气！',
  '做错的题，都是未来的分数！',
  '你的坚持，终将美好 ✨',
  '刷一题，就离目标近一步！',
]
