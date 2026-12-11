import { useEffect, useState } from "react";
import {
  ActivityCard,
  AlternativeMatchCard,
  ArrowLeft,
  ArrowRight,
  Avatar,
  AvatarStack,
  BottomNav,
  Button,
  ChatBubble,
  Chip,
  EmptyState,
  IconButton,
  Illustration,
  MatchRing,
  PrimaryMatchCard,
  ProgressBar,
  SectionHead,
  SummaryCard,
  Tag,
  Toast,
  type ActivityCardProps,
  type AvatarPerson,
  type SummaryRow,
} from "./components";

const yue: AvatarPerson = { label: "悦", color: "#e8e6fa" };
const xu: AvatarPerson = { label: "序", color: "#c9f25c" };
const yu: AvatarPerson = { label: "雨", color: "#ededf0" };
const zhi: AvatarPerson = { label: "知", color: "#f0f0f3" };
const tang: AvatarPerson = { label: "棠", color: "#b8e83f" };

const activities: ActivityCardProps[] = [
  {
    title: "九溪十八涧 · 轻松徒步",
    time: "周六 14:00",
    distance: "5 km",
    tag: "轻松",
    illustration: "jiuxi",
    variant: "lime",
    avatars: [yue, xu, yu],
    spots: "4/6 人",
    progress: 66,
  },
  {
    title: "宝石山日落线",
    time: "周六 16:00",
    distance: "3.5 km",
    tag: "摄影",
    illustration: "sunset",
    variant: "lavender",
    avatars: [xu, zhi],
    spots: "5/6 人",
    progress: 83,
  },
  {
    title: "十里琅珰 · 茶山线",
    time: "周日 09:30",
    distance: "8 km",
    tag: "中等",
    illustration: "tea",
    variant: "white",
    avatars: [yu, tang],
    spots: "3/6 人",
    progress: 50,
  },
  {
    title: "玉皇山人文线",
    time: "周日 14:00",
    distance: "4.5 km",
    tag: "人文",
    illustration: "pagoda",
    variant: "dark",
    avatars: [zhi, yue],
    spots: "4/6 人",
    progress: 66,
  },
];

const summaryRows: SummaryRow[] = [
  { label: "时间", value: "周六 14:00–17:00" },
  { label: "区域", value: "西湖区" },
  { label: "人数", value: "4–6 人 · 小规模" },
  { label: "难度", value: "轻松 · 不想太累" },
  { label: "兴趣", value: "自然 · 摄影" },
];

const primaryReasons = ["时间吻合", "通勤 25 分钟", "体力匹配", "都喜欢摄影"];

export default function App() {
  const [selectedArea, setSelectedArea] = useState("西湖区");
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    if (!toastVisible) return;
    const timer = window.setTimeout(() => setToastVisible(false), 1800);
    return () => window.clearTimeout(timer);
  }, [toastVisible]);

  const showToast = () => setToastVisible(true);

  return (
    <div className="gallery-page">
      <header className="gallery-head">
        <p className="kicker">FIRST ORBIT · REACT COMPONENTS v0.1</p>
        <h1>组件库预览</h1>
        <p>
          与 design-system 共用 class；8px 网格；所有插图 1:1 正方形。
          交互组件已带基础状态，业务页面可直接组合。
        </p>
      </header>

      <main className="gallery-grid">
        <section className="gallery-panel">
          <h2>Buttons</h2>
          <div className="gallery-row">
            <Button variant="primary" onClick={showToast}>
              Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="cta">CTA</Button>
            <IconButton label="返回">
              <ArrowLeft />
            </IconButton>
          </div>
          <Button variant="summary" onClick={showToast}>
            开始匹配
            <ArrowRight />
          </Button>
        </section>

        <section className="gallery-panel">
          <h2>Chips & Tags</h2>
          <div className="gallery-row">
            {["西湖区", "滨江区", "拱墅区"].map((area) => (
              <Chip
                key={area}
                active={selectedArea === area}
                onClick={() => setSelectedArea(area)}
              >
                {area}
              </Chip>
            ))}
          </div>
          <div className="gallery-row">
            <Chip tone="lavender" active>
              中等
            </Chip>
            <Tag>轻松</Tag>
          </div>
        </section>

        <section className="gallery-panel">
          <h2>Avatars & Progress</h2>
          <div className="gallery-row">
            <Avatar size="sm" color={yue.color}>
              {yue.label}
            </Avatar>
            <Avatar color={xu.color}>{xu.label}</Avatar>
            <Avatar size="lg" color={yu.color}>
              {yu.label}
            </Avatar>
            <Avatar size="xl" color={zhi.color}>
              {zhi.label}
            </Avatar>
          </div>
          <div className="gallery-row">
            <ProgressBar value={66} />
            <MatchRing value={86} />
          </div>
          <AvatarStack>
            <Avatar size="sm" color={yue.color}>
              {yue.label}
            </Avatar>
            <Avatar size="sm" color={xu.color}>
              {xu.label}
            </Avatar>
            <Avatar size="sm" color={yu.color}>
              {yu.label}
            </Avatar>
          </AvatarStack>
        </section>

        <section className="gallery-panel gallery-panel--wide">
          <SectionHead title="本周末的局" count="4 个" action="查看全部" />
          <div className="activity-list">
            {activities.map((activity) => (
              <ActivityCard key={activity.title} {...activity} onClick={showToast} />
            ))}
          </div>
        </section>

        <section className="gallery-panel">
          <h2>Chat & Summary</h2>
          <div className="gallery-stack">
            <ChatBubble from="ai">这个周末想去哪里走走？可以说说时间和想要的感觉。</ChatBubble>
            <ChatBubble from="user">这周六下午想去近郊走走，4–6 人。</ChatBubble>
            <div className="chips">
              {["西湖区", "滨江区"].map((area) => (
                <Chip
                  key={area}
                  active={selectedArea === area}
                  onClick={() => setSelectedArea(area)}
                >
                  {area}
                </Chip>
              ))}
            </div>
            <SummaryCard rows={summaryRows} onConfirm={showToast} />
          </div>
        </section>

        <section className="gallery-panel gallery-panel--wide">
          <h2>Match Cards</h2>
          <div className="gallery-match-row">
            <PrimaryMatchCard
              title="九溪十八涧 · 轻松徒步"
              meta="周六 14:00 · 5/6 人 · 5 km · 爬升 120 m"
              score={92}
              reasons={primaryReasons}
              avatars={[yue, xu, yu, zhi]}
              illustration="jiuxi"
              onView={showToast}
            />
            <div className="alt-list">
              <AlternativeMatchCard
                title="宝石山日落线"
                score={86}
                meta="周六 16:00 · 5/6 人 · 3.5 km"
                reason="时间稍晚，路线更短，城市日落"
                illustration="sunset"
                tone="lavender"
                onClick={showToast}
              />
              <AlternativeMatchCard
                title="玉皇山人文线"
                score={81}
                meta="周日 14:00 · 4/6 人 · 4.5 km"
                reason="换一天，人文路线，体力匹配"
                illustration="pagoda"
                tone="white"
                onClick={showToast}
              />
              <AlternativeMatchCard
                title="十里琅珰 · 茶山线"
                score={78}
                meta="周日 09:30 · 3/6 人 · 8 km"
                reason="中等难度，茶园景观，时间不同"
                illustration="tea"
                tone="lime"
                onClick={showToast}
              />
            </div>
          </div>
        </section>

        <section className="gallery-panel">
          <h2>Bottom Nav</h2>
          <BottomNav onCreate={showToast} />
        </section>

        <section className="gallery-panel">
          <h2>Empty State</h2>
          <EmptyState
            illustration={<Illustration name="tea" size={120} rounded="lg" />}
            title="这个周末还没有局"
            description="说一句你想做的事，AI 帮你组一个。"
            action={
              <Button variant="primary" onClick={showToast}>
                一句话组局
              </Button>
            }
          />
        </section>
      </main>

      <Toast message="已为你换一批候选" visible={toastVisible} />
    </div>
  );
}
