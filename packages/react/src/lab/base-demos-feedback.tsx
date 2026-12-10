// HeroUI Base 展廊 · 状态与反馈组（8 个）。
import {
  Alert,
  Badge,
  Button,
  Chip,
  Label,
  Meter,
  ProgressBar,
  ProgressCircle,
  Skeleton,
  Spinner,
} from "@heroui/react";
import {CircleCheck} from "@gravity-ui/icons";

export function AlertDemo() {
  return (
    <div className="base-col">
      <Alert status="accent">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>有 2 个节点待更新</Alert.Title>
          <Alert.Description>维护窗口已开启，可以安全重启。</Alert.Description>
        </Alert.Content>
      </Alert>
      <Alert status="success">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>部署成功</Alert.Title>
        </Alert.Content>
      </Alert>
      <Alert status="danger">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>健康检查失败</Alert.Title>
          <Alert.Description>dash.peyt.org 连续 3 次超时。</Alert.Description>
        </Alert.Content>
      </Alert>
    </div>
  );
}

export function BadgeDemo() {
  return (
    <div className="base-row">
      <Badge color="danger" placement="top-right" size="sm">
        <Badge.Anchor>
          <Button variant="secondary">通知</Button>
        </Badge.Anchor>
        <Badge.Label>3</Badge.Label>
      </Badge>
      <Badge color="success" placement="top-right" size="sm">
        <Badge.Anchor>
          <span className="base-avatar">T</span>
        </Badge.Anchor>
      </Badge>
    </div>
  );
}

export function ChipDemo() {
  return (
    <div className="base-row base-row--wrap">
      <Chip variant="soft" color="success">
        正常运行
      </Chip>
      <Chip variant="soft" color="warning">
        维护中
      </Chip>
      <Chip variant="soft" color="danger">
        异常
      </Chip>
      <Chip variant="secondary">默认</Chip>
      <Chip variant="primary">主色</Chip>
    </div>
  );
}

export function MeterDemo() {
  return (
    <Meter className="base-control" value={68} minValue={0} maxValue={100}>
      <Label>存储占用</Label>
      <Meter.Output />
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  );
}

export function ProgressBarDemo() {
  return (
    <div className="base-col base-control">
      <ProgressBar value={62} aria-label="构建进度">
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
        <ProgressBar.Output />
      </ProgressBar>
      <ProgressBar isIndeterminate aria-label="正在同步">
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
    </div>
  );
}

export function ProgressCircleDemo() {
  return (
    <div className="base-row">
      <ProgressCircle value={72} size="lg" aria-label="CPU 72%">
        <ProgressCircle.Track>
          <ProgressCircle.TrackCircle />
          <ProgressCircle.FillCircle />
        </ProgressCircle.Track>
      </ProgressCircle>
      <ProgressCircle isIndeterminate size="md" aria-label="加载中">
        <ProgressCircle.Track>
          <ProgressCircle.TrackCircle />
          <ProgressCircle.FillCircle />
        </ProgressCircle.Track>
      </ProgressCircle>
    </div>
  );
}

export function SkeletonDemo() {
  return (
    <div className="base-skeleton-stack">
      <div className="base-skeleton-row">
        <Skeleton className="base-skeleton-avatar" />
        <div className="base-skeleton-lines">
          <Skeleton className="base-skeleton-line base-skeleton-line--short" />
          <Skeleton className="base-skeleton-line" />
        </div>
      </div>
      <Skeleton className="base-skeleton-block" />
    </div>
  );
}

export function SpinnerDemo() {
  return (
    <div className="base-row">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  );
}

export function BaseFeedbackDemos({ slug }: { slug: string }) {
  switch (slug) {
    case "alert":
      return <AlertDemo />;
    case "badge":
      return <BadgeDemo />;
    case "chip":
      return <ChipDemo />;
    case "meter":
      return <MeterDemo />;
    case "progress-bar":
      return <ProgressBarDemo />;
    case "progress-circle":
      return <ProgressCircleDemo />;
    case "skeleton":
      return <SkeletonDemo />;
    case "spinner":
      return <SpinnerDemo />;
    default:
      return null;
  }
}