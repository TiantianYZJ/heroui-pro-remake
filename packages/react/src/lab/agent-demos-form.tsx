// Agent UI / Form Elements（9 个公开示例）——按 Storybook 结构重写。
// 内容保留英文示例文案，便于与官方 story 逐项对照；控件全部真实可交互。
import { useState } from "react";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  ComboBox,
  DateField,
  DatePicker,
  DateRangePicker,
  Description,
  Input,
  Label,
  ListBox,
  NumberField,
  Radio,
  RadioGroup,
  RangeCalendar,
  Select,
  Slider,
  Switch,
  TextArea,
  TextField,
  TimeField,
  ToggleButton,
  ToggleButtonGroup,
  Calendar,
  Separator,
} from "@heroui/react";
import { getLocalTimeZone, parseDate, parseTime, today } from "@internationalized/date";
import { Xmark } from "@gravity-ui/icons";

const COUNTRIES = [
  { id: "us", name: "United States" },
  { id: "ca", name: "Canada" },
  { id: "gb", name: "United Kingdom" },
  { id: "de", name: "Germany" },
  { id: "jp", name: "Japan" },
  { id: "sg", name: "Singapore" },
];

function FieldLabel({ children, required = false }: { children: React.ReactNode; required?: boolean }) {
  return (
    <span className="agent-field__label">
      {children}
      {required && <span className="agent-required">*</span>}
    </span>
  );
}

export function CompleteFormDemo() {
  const [threshold, setThreshold] = useState(70);
  const start = parseDate("2026-08-01");
  const end = parseDate("2026-08-31");
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Report preferences</span>
        <span className="agent-form__sub">Native controls optimized for streamed GenUI snapshots.</span>
      </div>

      <div className="agent-field">
        <FieldLabel required>Report name</FieldLabel>
        <TextField defaultValue="Weekly pipeline" isRequired aria-label="Report name">
          <Input variant="secondary" />
        </TextField>
      </div>

      <div className="agent-field">
        <FieldLabel>Instructions</FieldLabel>
        <TextField defaultValue="Focus on accounts at risk..." aria-label="Instructions">
          <TextArea variant="secondary" rows={3} />
        </TextField>
      </div>

      <div className="agent-field">
        <FieldLabel>Region</FieldLabel>
        <Select variant="secondary" aria-label="Region" placeholder="Select an option">
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {COUNTRIES.map((country) => (
                <ListBox.Item key={country.id} id={country.id} textValue={country.name}>
                  {country.name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>

      <div className="agent-field">
        <RadioGroup variant="secondary" defaultValue="weekly" aria-label="Cadence">
          <Label>Cadence</Label>
          <Radio value="daily">
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <Label>Daily</Label>
            </Radio.Content>
          </Radio>
          <Radio value="weekly">
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <Label>Weekly</Label>
            </Radio.Content>
          </Radio>
          <Radio value="monthly">
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <Label>Monthly</Label>
            </Radio.Content>
          </Radio>
        </RadioGroup>
      </div>

      <div className="agent-field">
        <CheckboxGroup variant="secondary" defaultValue={["email"]} aria-label="Delivery">
          <Label>Delivery</Label>
          <Checkbox variant="secondary" value="email">
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label>Email</Label>
            </Checkbox.Content>
          </Checkbox>
          <Checkbox variant="secondary" value="dashboard">
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label>Dashboard</Label>
            </Checkbox.Content>
          </Checkbox>
          <Checkbox variant="secondary" value="slack">
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label>Slack</Label>
            </Checkbox.Content>
          </Checkbox>
        </CheckboxGroup>
      </div>

      <div className="agent-field">
        <FieldLabel>Maximum accounts</FieldLabel>
        <NumberField variant="secondary" defaultValue={25} minValue={0} maxValue={500} aria-label="Maximum accounts">
          <NumberField.Group>
            <NumberField.DecrementButton />
            <NumberField.Input />
            <NumberField.IncrementButton />
          </NumberField.Group>
        </NumberField>
      </div>

      <div className="agent-field">
        <Slider
          aria-label="Confidence threshold"
          value={threshold}
          minValue={0}
          maxValue={100}
          step={5}
          onChange={(value) => {
            if (typeof value === "number") setThreshold(value);
          }}
        >
          <Label>Confidence threshold</Label>
          <Slider.Output />
          <Slider.Track>
            <Slider.Fill />
            <Slider.Thumb />
          </Slider.Track>
          <Description>Only include accounts at or above this confidence score.</Description>
        </Slider>
      </div>

      <div className="agent-field">
        <FieldLabel>Reporting window</FieldLabel>
        <DateRangePicker
          aria-label="Reporting window"
          defaultValue={{ start, end }}
          startName="reportStart"
          endName="reportEnd"
        >
          <DateField.Group variant="secondary" fullWidth>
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
            <RangeCalendar aria-label="Reporting window">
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
      </div>

      <div className="agent-field">
        <FieldLabel>Delivery time</FieldLabel>
        <TimeField defaultValue={parseTime("09:00")} aria-label="Delivery time">
          <TimeField.Group variant="secondary">
            <TimeField.Input>
              {(segment) => <TimeField.Segment segment={segment} />}
            </TimeField.Input>
          </TimeField.Group>
        </TimeField>
      </div>

      <div className="agent-switch-row">
        <Switch defaultSelected aria-label="Notify me">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Content>
        </Switch>
        <div className="agent-switch-row__text">
          <span className="agent-switch-row__title">Notify me</span>
          <span className="agent-switch-row__desc">Send a notification when the report is ready.</span>
        </div>
      </div>

      <div className="agent-actions">
        <Button variant="primary" size="sm">
          Save preferences
        </Button>
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function CompactFormDemo() {
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Schedule review</span>
      </div>
      <div className="agent-field">
        <FieldLabel required>Email</FieldLabel>
        <TextField isRequired aria-label="Email">
          <Input variant="secondary" />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Review date</FieldLabel>
        <DatePicker aria-label="Review date">
          <DateField.Group variant="secondary">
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
            <Calendar aria-label="Review date">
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
      </div>
      <div className="agent-actions">
        <Button variant="primary" size="sm">
          Confirm
        </Button>
      </div>
    </div>
  );
}

export function ComboboxSingleDemo() {
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Update billing</span>
      </div>
      <div className="agent-field">
        <FieldLabel>Billing country</FieldLabel>
        <ComboBox variant="secondary" aria-label="Billing country" defaultSelectedKey="us">
          <ComboBox.InputGroup>
            <Input placeholder="Search countries..." />
            <ComboBox.Trigger />
          </ComboBox.InputGroup>
          <ComboBox.Popover>
            <ListBox>
              {COUNTRIES.map((country) => (
                <ListBox.Item key={country.id} id={country.id} textValue={country.name}>
                  {country.name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </ComboBox.Popover>
        </ComboBox>
        <span className="agent-field__desc">Filters as you type, so a long list stays usable.</span>
      </div>
      <div className="agent-actions">
        <Button variant="primary" size="sm">
          Apply
        </Button>
      </div>
    </div>
  );
}

export function ComboboxMultipleDemo() {
  const [selected, setSelected] = useState<string[]>(["enterprise"]);
  const labels: Record<string, string> = {
    enterprise: "Enterprise",
    smb: "SMB",
    startup: "Startup",
    agency: "Agency",
  };
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Build a segment</span>
      </div>
      <div className="agent-field">
        <FieldLabel>Account segments</FieldLabel>
        <ComboBox
          variant="secondary"
          aria-label="Account segments"
          selectionMode="multiple"
          value={selected}
          onChange={(keys) => setSelected(keys as string[])}
        >
          <ComboBox.InputGroup>
            <Input placeholder="Search segments..." />
            <ComboBox.Trigger />
          </ComboBox.InputGroup>
          <ComboBox.Popover>
            <ListBox selectionMode="multiple">
              {Object.entries(labels).map(([id, name]) => (
                <ListBox.Item key={id} id={id} textValue={name}>
                  {name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </ComboBox.Popover>
        </ComboBox>
        <span className="agent-field__desc">Chosen tags appear below and can be removed individually.</span>
      </div>
      <div className="agent-tag-row">
        {selected.map((id) => (
          <span key={id} className="agent-selected-tag">
            {labels[id]}
            <button
              type="button"
              aria-label={`Remove ${labels[id]}`}
              onClick={() => setSelected((prev) => prev.filter((item) => item !== id))}
            >
              <Xmark width={11} height={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="agent-actions">
        <Button variant="primary" size="sm">
          Save segment
        </Button>
      </div>
    </div>
  );
}

export function DraftEmailDemo() {
  return (
    <div className="agent-form agent-form--wide">
      <div className="agent-from">
        From <strong>team@heroui.com</strong>
      </div>
      <Separator />
      <div className="agent-form__head">
        <span className="agent-form__title">Draft email</span>
      </div>
      <div className="agent-field">
        <FieldLabel>To</FieldLabel>
        <TextField defaultValue="team@heroui.com" aria-label="To">
          <Input variant="secondary" />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Subject</FieldLabel>
        <TextField defaultValue="HeroUI Pro roadmap" aria-label="Subject">
          <Input variant="secondary" />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Message</FieldLabel>
        <TextField
          defaultValue={"Hey team,\n\nAny updates on the HeroUI Pro roadmap? We're especially curious about Agent UI components."}
          aria-label="Message"
        >
          <TextArea variant="secondary" rows={4} />
        </TextField>
      </div>
      <div className="agent-actions">
        <Button variant="outline" size="sm">
          Discard
        </Button>
        <Button variant="primary" size="sm">
          Send email
        </Button>
      </div>
    </div>
  );
}

export function CreateTaskDemo() {
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Create task</span>
      </div>
      <div className="agent-field">
        <FieldLabel>Task title</FieldLabel>
        <TextField defaultValue="Design resizable popup mode" aria-label="Task title">
          <Input variant="secondary" />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Description</FieldLabel>
        <TextField
          defaultValue="Create a proposal for dynamic height and user resizing."
          aria-label="Description"
        >
          <TextArea variant="secondary" rows={3} />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Due date</FieldLabel>
        <DatePicker defaultValue={today(getLocalTimeZone())} aria-label="Due date">
          <DateField.Group variant="secondary">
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
            <Calendar aria-label="Due date">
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
      </div>
      <div className="agent-actions">
        <Button variant="primary" size="sm">
          Create task
        </Button>
      </div>
    </div>
  );
}

export function SoftwarePurchaseDemo() {
  return (
    <div className="agent-form agent-form--compact">
      <div className="agent-form__head">
        <span className="agent-form__title">Software purchase · $125/month</span>
      </div>
      <div className="agent-field">
        <FieldLabel>What is it for?</FieldLabel>
        <TextField defaultValue="HeroUI Pro" aria-label="What is it for">
          <Input variant="secondary" />
        </TextField>
      </div>
      <div className="agent-field">
        <FieldLabel>Start date</FieldLabel>
        <DatePicker defaultValue={parseDate("2026-10-01")} aria-label="Start date">
          <DateField.Group variant="secondary">
            <DateField.Input>
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>
            <DateField.Suffix>
              <DatePicker.Trigger>
                <DatePicker.TriggerIndicator />
              </DatePicker.Trigger>
            </DateField.Suffix>
          </DateField.Group>
        </DatePicker>
      </div>
      <div className="agent-field">
        <FieldLabel>End date</FieldLabel>
        <DatePicker defaultValue={parseDate("2027-10-01")} aria-label="End date">
          <DateField.Group variant="secondary">
            <DateField.Input>
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>
            <DateField.Suffix>
              <DatePicker.Trigger>
                <DatePicker.TriggerIndicator />
              </DatePicker.Trigger>
            </DateField.Suffix>
          </DateField.Group>
        </DatePicker>
      </div>
      <div className="agent-field">
        <FieldLabel>Volume</FieldLabel>
        <Select variant="secondary" aria-label="Volume" defaultSelectedKey="5">
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {["1", "5", "10", "25"].map((seats) => (
                <ListBox.Item key={seats} id={seats} textValue={`${seats} seats`}>
                  {seats} seats
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>
      <div className="agent-actions">
        <Button variant="outline" size="sm">
          Discard
        </Button>
        <Button variant="primary" size="sm">
          Confirm
        </Button>
      </div>
    </div>
  );
}

export function SwitchesDemo() {
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Notifications</span>
      </div>
      <div className="agent-switch-row">
        <Switch defaultSelected aria-label="Risk alerts">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Content>
        </Switch>
        <div className="agent-switch-row__text">
          <span className="agent-switch-row__title">Risk alerts</span>
          <span className="agent-switch-row__desc">Notify me when a high-value account changes</span>
        </div>
      </div>
      <div className="agent-switch-row">
        <Switch aria-label="Weekly digest">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Content>
        </Switch>
        <div className="agent-switch-row__text">
          <span className="agent-switch-row__title">Weekly digest</span>
          <span className="agent-switch-row__desc">Include weekly executive summaries</span>
        </div>
      </div>
    </div>
  );
}

export function TogglesDemo() {
  return (
    <div className="agent-form">
      <div className="agent-form__head">
        <span className="agent-form__title">Time range</span>
      </div>
      <ToggleButtonGroup
        className="agent-segmented"
        aria-label="Time range"
        defaultSelectedKeys={["month"]}
        selectionMode="single"
        disallowEmptySelection
      >
        <ToggleButton id="week">Week</ToggleButton>
        <ToggleButton id="month">Month</ToggleButton>
        <ToggleButton id="quarter">Quarter</ToggleButton>
      </ToggleButtonGroup>
    </div>
  );
}

export function AgentFormDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "complete-form":
      return <CompleteFormDemo />;
    case "compact-form":
      return <CompactFormDemo />;
    case "combobox-single":
      return <ComboboxSingleDemo />;
    case "combobox-multiple":
      return <ComboboxMultipleDemo />;
    case "draft-email":
      return <DraftEmailDemo />;
    case "create-task":
      return <CreateTaskDemo />;
    case "software-purchase":
      return <SoftwarePurchaseDemo />;
    case "switches":
      return <SwitchesDemo />;
    case "toggles":
      return <TogglesDemo />;
    default:
      return null;
  }
}