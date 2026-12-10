// HeroUI Base 展廊 · 输入与表单组（29 个）。
// 展台只写「最小可用 + 一眼看懂」的基本态，不复制官方文档的全部变体；
// 每个组件都真实可交互，复杂组件的组合结构与本项目现有页面保持一致。
import { useState } from "react";
import {
  Autocomplete,
  Button,
  Calendar,
  Checkbox,
  CheckboxGroup,
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ComboBox,
  DateField,
  DatePicker,
  DateRangePicker,
  Description,
  FieldError,
  Fieldset,
  Form,
  Input,
  InputGroup,
  InputOTP,
  Label,
  ListBox,
  NumberField,
  Radio,
  RadioGroup,
  RangeCalendar,
  SearchField,
  Select,
  Slider,
  Switch,
  TextArea,
  TextField,
  TimeField,
  ToggleButton,
  ToggleButtonGroup,
  useFilter,
} from "@heroui/react";
import { Eye, Globe } from "@gravity-ui/icons";
import { getLocalTimeZone, today } from "@internationalized/date";

const FRUITS = [
  { id: "apple", label: "苹果" },
  { id: "banana", label: "香蕉" },
  { id: "cherry", label: "樱桃" },
  { id: "grape", label: "葡萄" },
];

export function AutocompleteDemo() {
  const { contains } = useFilter({ sensitivity: "base" });
  const [value, setValue] = useState<string | null>(null);
  return (
    <Autocomplete
      className="base-control"
      aria-label="选择水果"
      placeholder="搜索或选择"
      selectionMode="single"
      value={value}
      onChange={(key) => setValue(key === null ? null : String(key))}
    >
      <Autocomplete.Trigger>
        <Autocomplete.Value />
        <Autocomplete.ClearButton />
        <Autocomplete.Indicator />
      </Autocomplete.Trigger>
      <Autocomplete.Popover>
        <Autocomplete.Filter filter={contains}>
          <SearchField autoFocus aria-label="搜索水果" variant="secondary">
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="搜索…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <ListBox>
            {FRUITS.map((fruit) => (
              <ListBox.Item key={fruit.id} id={fruit.id} textValue={fruit.label}>
                {fruit.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Autocomplete.Filter>
      </Autocomplete.Popover>
    </Autocomplete>
  );
}

export function CheckboxDemo() {
  return (
    <div className="base-col">
      <Checkbox defaultSelected>
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>接收构建通知</Label>
        </Checkbox.Content>
      </Checkbox>
      <Checkbox isIndeterminate>
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>部分成员已读</Label>
        </Checkbox.Content>
      </Checkbox>
      <Checkbox isDisabled>
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>已停用的选项</Label>
        </Checkbox.Content>
      </Checkbox>
    </div>
  );
}

export function CheckboxGroupDemo() {
  return (
    <CheckboxGroup className="base-control" defaultValue={["monitor"]} name="scopes">
      <Label>通知范围</Label>
      <Description>可以多选，保存后立即生效。</Description>
      <Checkbox value="monitor">
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>服务异常</Label>
        </Checkbox.Content>
      </Checkbox>
      <Checkbox value="deploy">
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>部署完成</Label>
        </Checkbox.Content>
      </Checkbox>
      <Checkbox value="billing">
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label>余额提醒</Label>
        </Checkbox.Content>
      </Checkbox>
    </CheckboxGroup>
  );
}

export function ColorAreaDemo() {
  return (
    <ColorArea
      aria-label="颜色面板"
      className="base-color-area"
      colorSpace="hsb"
      defaultValue="#0485F7"
      xChannel="saturation"
      yChannel="brightness"
    >
      <ColorArea.Thumb />
    </ColorArea>
  );
}

export function ColorFieldDemo() {
  return (
    <ColorField className="base-control" defaultValue="#0485F7">
      <Label>品牌色</Label>
      <ColorField.Group>
        <ColorField.Prefix>
          <ColorSwatch size="xs" />
        </ColorField.Prefix>
        <ColorField.Input />
      </ColorField.Group>
    </ColorField>
  );
}

export function ColorPickerDemo() {
  return (
    <ColorPicker defaultValue="#0485F7">
      <ColorPicker.Trigger>
        <ColorSwatch size="lg" />
        <Label>选择颜色</Label>
      </ColorPicker.Trigger>
      <ColorPicker.Popover className="gap-2">
        <ColorArea
          aria-label="颜色面板"
          className="max-w-full"
          colorSpace="hsb"
          xChannel="saturation"
          yChannel="brightness"
        >
          <ColorArea.Thumb />
        </ColorArea>
        <ColorSlider aria-label="色相" channel="hue" colorSpace="hsb">
          <Label>色相</Label>
          <ColorSlider.Output />
          <ColorSlider.Track>
            <ColorSlider.Thumb />
          </ColorSlider.Track>
        </ColorSlider>
      </ColorPicker.Popover>
    </ColorPicker>
  );
}

export function ColorSliderDemo() {
  return (
    <ColorSlider className="base-control" channel="hue" colorSpace="hsb" defaultValue="#0485F7">
      <Label>色相</Label>
      <ColorSlider.Output />
      <ColorSlider.Track>
        <ColorSlider.Thumb />
      </ColorSlider.Track>
    </ColorSlider>
  );
}

export function ComboBoxDemo() {
  return (
    <ComboBox className="base-control" defaultSelectedKey="apple">
      <Label>水果</Label>
      <ComboBox.InputGroup>
        <Input placeholder="输入以筛选…" />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <ComboBox.Popover>
        <ListBox>
          {FRUITS.map((fruit) => (
            <ListBox.Item key={fruit.id} id={fruit.id} textValue={fruit.label}>
              {fruit.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </ComboBox.Popover>
    </ComboBox>
  );
}

export function DateFieldDemo() {
  return (
    <DateField className="base-control">
      <Label>日期</Label>
      <DateField.Group>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
      </DateField.Group>
      <Description>直接编辑年 / 月 / 日分段。</Description>
    </DateField>
  );
}

export function DatePickerDemo() {
  return (
    <DatePicker className="base-control" defaultValue={today(getLocalTimeZone())}>
      <Label>日期</Label>
      <DateField.Group>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar aria-label="选择日期">
          <Calendar.Header>
            <Calendar.Heading />
            <Calendar.NavButton slot="previous" />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

export function DateRangePickerDemo() {
  const start = today(getLocalTimeZone());
  return (
    <DateRangePicker
      className="base-control"
      defaultValue={{ start, end: start.add({ days: 4 }) }}
      startName="rangeStart"
      endName="rangeEnd"
    >
      <Label>起止日期</Label>
      <DateField.Group fullWidth>
        <DateField.Input slot="start">
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateRangePicker.RangeSeparator />
        <DateField.Input slot="end">
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DateRangePicker.Trigger>
            <DateRangePicker.TriggerIndicator />
          </DateRangePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DateRangePicker.Popover>
        <RangeCalendar aria-label="选择起止日期">
          <RangeCalendar.Header>
            <RangeCalendar.Heading />
            <RangeCalendar.NavButton slot="previous" />
            <RangeCalendar.NavButton slot="next" />
          </RangeCalendar.Header>
          <RangeCalendar.Grid>
            <RangeCalendar.GridHeader>
              {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
            </RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>
              {(date) => <RangeCalendar.Cell date={date} />}
            </RangeCalendar.GridBody>
          </RangeCalendar.Grid>
        </RangeCalendar>
      </DateRangePicker.Popover>
    </DateRangePicker>
  );
}

export function FieldErrorDemo() {
  return (
    <TextField className="base-control" isInvalid isRequired>
      <Label>域名</Label>
      <Input placeholder="dash.example.com" />
      <FieldError>域名格式不对，示例：dash.example.com。</FieldError>
    </TextField>
  );
}

export function FieldsetDemo() {
  return (
    <Fieldset className="base-control">
      <Fieldset.Legend>部署设置</Fieldset.Legend>
      <Fieldset.Group>
        <TextField>
          <Label>环境</Label>
          <Input placeholder="production" />
        </TextField>
        <TextField>
          <Label>区域</Label>
          <Input placeholder="cn-east-1" />
        </TextField>
      </Fieldset.Group>
      <Fieldset.Actions>
        <Button size="sm" variant="secondary">
          取消
        </Button>
        <Button size="sm" variant="primary">
          保存
        </Button>
      </Fieldset.Actions>
    </Fieldset>
  );
}

export function FormDemo() {
  const [sent, setSent] = useState(false);
  return (
    <Form
      className="base-control base-col"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <TextField isRequired>
        <Label>显示名</Label>
        <Input placeholder="例如：Alex Chen" />
      </TextField>
      <Button type="submit" variant="primary">
        提交
      </Button>
      {sent && <Description>表单已提交（演示不会发请求）。</Description>}
    </Form>
  );
}

export function InputDemo() {
  return (
    <TextField className="base-control">
      <Label>显示名</Label>
      <Input placeholder="输入成员显示名" />
      <Description>会出现在名片和成员列表里。</Description>
    </TextField>
  );
}

export function InputGroupDemo() {
  return (
    <TextField className="base-control">
      <Label>站点地址</Label>
      <InputGroup>
        <InputGroup.Prefix>
          <Globe width={14} height={14} aria-hidden="true" />
        </InputGroup.Prefix>
        <InputGroup.Input placeholder="dash.peyt.org" />
        <InputGroup.Suffix>.peyt.org</InputGroup.Suffix>
      </InputGroup>
    </TextField>
  );
}

export function InputOTPDemo() {
  return (
    <InputOTP className="base-control" maxLength={6}>
      <Label>验证码</Label>
      <InputOTP.Group>
        {Array.from({ length: 6 }, (_, index) => (
          <InputOTP.Slot key={index} index={index} />
        ))}
      </InputOTP.Group>
    </InputOTP>
  );
}

export function LabelDemo() {
  return (
    <TextField className="base-control">
      <Label>显示名</Label>
      <Input placeholder="例如：Alex Chen" />
      <Description>Label 会自动关联同组控件，点击文字也能聚焦输入框。</Description>
    </TextField>
  );
}

export function NumberFieldDemo() {
  return (
    <NumberField className="base-control" defaultValue={3} minValue={0} maxValue={20}>
      <Label>副本数</Label>
      <NumberField.Group>
        <NumberField.DecrementButton />
        <NumberField.Input />
        <NumberField.IncrementButton />
      </NumberField.Group>
      <Description>0–20，按 1 递增。</Description>
    </NumberField>
  );
}

export function RadioGroupDemo() {
  return (
    <RadioGroup className="base-control" defaultValue="core" orientation="vertical">
      <Label>成员头衔</Label>
      <Radio value="member">
        <Radio.Content>
          <Radio.Control>
            <Radio.Indicator />
          </Radio.Control>
          <Label>普通成员</Label>
        </Radio.Content>
      </Radio>
      <Radio value="core">
        <Radio.Content>
          <Radio.Control>
            <Radio.Indicator />
          </Radio.Control>
          <Label>核心成员</Label>
        </Radio.Content>
      </Radio>
    </RadioGroup>
  );
}

export function SearchFieldDemo() {
  return (
    <SearchField className="base-control" aria-label="搜索项目">
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder="搜索项目…" />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}

export function SelectDemo() {
  return (
    <Select className="base-control" defaultSelectedKey="core">
      <Label>成员头衔</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          <ListBox.Item id="member" textValue="普通成员">
            普通成员
            <ListBox.ItemIndicator />
          </ListBox.Item>
          <ListBox.Item id="core" textValue="核心成员">
            核心成员
            <ListBox.ItemIndicator />
          </ListBox.Item>
          <ListBox.Item id="founder" textValue="联合创始人">
            联合创始人
            <ListBox.ItemIndicator />
          </ListBox.Item>
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

export function SliderDemo() {
  const [value, setValue] = useState(60);
  return (
    <Slider
      className="base-control"
      value={value}
      minValue={0}
      maxValue={100}
      step={1}
      onChange={(next) => {
        if (typeof next === "number") setValue(next);
      }}
    >
      <Label>CPU 阈值</Label>
      <Slider.Output>{value}%</Slider.Output>
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  );
}

export function SwitchDemo() {
  return (
    <Switch className="base-control" defaultSelected>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>自动部署</Label>
      </Switch.Content>
      <Description>main 分支通过检查后自动发布。</Description>
    </Switch>
  );
}

export function TextAreaDemo() {
  return (
    <TextField className="base-control">
      <Label>项目简介</Label>
      <TextArea rows={3} placeholder="一句话介绍这个项目…" />
      <Description>最多 200 字。</Description>
    </TextField>
  );
}

export function TextFieldDemo() {
  return (
    <TextField className="base-control">
      <Label>GitHub 用户名</Label>
      <Input placeholder="例如：Alex Chen" />
      <Description>用于关联贡献与头像。</Description>
    </TextField>
  );
}

export function TimeFieldDemo() {
  return (
    <TimeField className="base-control">
      <Label>每日检查时间</Label>
      <TimeField.Group>
        <TimeField.Input>
          {(segment) => <TimeField.Segment segment={segment} />}
        </TimeField.Input>
      </TimeField.Group>
      <Description>按本机时区显示。</Description>
    </TimeField>
  );
}

export function ToggleButtonDemo() {
  const [selected, setSelected] = useState(true);
  return (
    <ToggleButton
      className="base-control"
      isSelected={selected}
      onChange={setSelected}
    >
      <Eye width={14} height={14} aria-hidden="true" />
      仅看异常
    </ToggleButton>
  );
}

export function ToggleButtonGroupDemo() {
  return (
    <ToggleButtonGroup
      className="base-control"
      aria-label="时间范围"
      defaultSelectedKeys={["7d"]}
      selectionMode="single"
      disallowEmptySelection
    >
      <ToggleButton id="24h">24 小时</ToggleButton>
      <ToggleButton id="7d">7 天</ToggleButton>
      <ToggleButton id="30d">30 天</ToggleButton>
    </ToggleButtonGroup>
  );
}

export function BaseInputDemos({ slug }: { slug: string }) {
  switch (slug) {
    case "autocomplete":
      return <AutocompleteDemo />;
    case "checkbox":
      return <CheckboxDemo />;
    case "checkbox-group":
      return <CheckboxGroupDemo />;
    case "color-area":
      return <ColorAreaDemo />;
    case "color-field":
      return <ColorFieldDemo />;
    case "color-picker":
      return <ColorPickerDemo />;
    case "color-slider":
      return <ColorSliderDemo />;
    case "combo-box":
      return <ComboBoxDemo />;
    case "date-field":
      return <DateFieldDemo />;
    case "date-picker":
      return <DatePickerDemo />;
    case "date-range-picker":
      return <DateRangePickerDemo />;
    case "field-error":
      return <FieldErrorDemo />;
    case "fieldset":
      return <FieldsetDemo />;
    case "form":
      return <FormDemo />;
    case "input":
      return <InputDemo />;
    case "input-group":
      return <InputGroupDemo />;
    case "input-otp":
      return <InputOTPDemo />;
    case "label":
      return <LabelDemo />;
    case "number-field":
      return <NumberFieldDemo />;
    case "radio-group":
      return <RadioGroupDemo />;
    case "search-field":
      return <SearchFieldDemo />;
    case "select":
      return <SelectDemo />;
    case "slider":
      return <SliderDemo />;
    case "switch":
      return <SwitchDemo />;
    case "text-area":
      return <TextAreaDemo />;
    case "text-field":
      return <TextFieldDemo />;
    case "time-field":
      return <TimeFieldDemo />;
    case "toggle-button":
      return <ToggleButtonDemo />;
    case "toggle-button-group":
      return <ToggleButtonGroupDemo />;
    default:
      return null;
  }
}