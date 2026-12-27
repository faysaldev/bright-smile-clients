"use client";

import CareIcon from "@/src/components/care/CareIcon";
import Choice, { CheckMark } from "@/src/components/care/Choice";
import { FOODS, type DraftMedicine } from "@/src/lib/careTypes";
import {
  capitalize,
  describeDoseAndDays,
  formatDays,
  getAmounts,
  getMissing,
  getTotal,
  TIMES,
} from "@/src/lib/doses";

const ICONS = ["sun", "noon", "moon"] as const;
const DAYS = [3, 5, 7, 10, 14];
const MAX_DAYS = 90;

/** When, how much, with food or not, and for how long. */
export default function DoseEditor({
  medicine,
  onChange,
  onRemove,
  onDone,
}: {
  medicine: DraftMedicine;
  onChange: (changes: Partial<DraftMedicine>) => void;
  onRemove: () => void;
  onDone: () => void;
}) {
  const { name, form, amount, times, food, days } = medicine;
  const amounts = getAmounts(form);
  const missing = getMissing(medicine);
  const total = getTotal(medicine);

  return (
    <div className="flex flex-col gap-5.5 pb-1.5">
      <fieldset>
        <legend className="mb-2.5 text-[15px] font-medium">When to take it</legend>
        <div className="flex gap-2">
          {TIMES.map((time, index) => (
            <button
              key={time}
              type="button"
              aria-pressed={times[index]}
              onClick={() => onChange({ times: times.map((isOn, other) => (other === index ? !isOn : isOn)) })}
              className="flex min-h-29 min-w-0 flex-1 flex-col justify-between gap-3.5 rounded-2xl border-[1.5px] border-line-strong bg-white p-3 text-left transition-colors duration-300 hover:border-foreground aria-pressed:border-seafoam aria-pressed:bg-seafoam sm:p-3.5"
            >
              <span className="flex w-full items-center justify-between">
                <CareIcon name={ICONS[index]} size={26} />
                <CheckMark isOn={times[index]} />
              </span>
              <span className="max-w-full">
                <span className="block text-[17px] leading-snug font-medium tracking-tight">{time}</span>
                <span className="block text-sm wrap-break-word">{times[index] ? capitalize(amount) || "How much?" : "Skip"}</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-x-5 gap-y-5.5 md:grid-cols-2">
        <div>
          <p className="mb-2.5 text-[15px] font-medium">How much each time</p>
          <Choice label={`How much ${name} each time`} options={amounts} value={amount} onChange={(value) => onChange({ amount: value })} />
          <div className="mt-2">
            <Other
              label="Other amount"
              placeholder={form === "Tablet" ? "1½ tablets" : "Write it"}
              maxLength={20}
              value={amounts.includes(amount) ? "" : amount}
              onChange={(value) => onChange({ amount: value || amounts[0] })}
            />
          </div>
        </div>
        <div>
          <p className="mb-2.5 text-[15px] font-medium">With food</p>
          <Choice label={`${name} with food`} options={FOODS} value={food} onChange={(value) => onChange({ food: value })} />
        </div>
      </div>
      <div>
        <p className="mb-2.5 text-[15px] font-medium">For how long</p>
        <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_10rem]">
          <Choice label={`How long to take ${name}`} options={DAYS} value={days} onChange={(value) => onChange({ days: value })} format={formatDays} />
          <Other
            label="Other number of days"
            isNumber
            placeholder="21"
            maxLength={2}
            value={days && !DAYS.includes(days) ? String(days) : ""}
            onChange={(value) => {
              const number = Number(value.replace(/\D/g, ""));
              if (number <= MAX_DAYS) onChange({ days: number || null });
            }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl bg-foam p-4.5">
        <p role="status" className="flex-1 basis-65 text-[17px] leading-snug tracking-tight text-pretty">
          {missing ? `${missing}.` : `${describeDoseAndDays(medicine)}.`}
          {!missing && total && <span className="text-mute"> {total} in total.</span>}
        </p>
        <div className="flex gap-1">
          <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className="site-button site-button-sm text-wine">
            Remove
          </button>
          <button type="button" onClick={onDone} className="site-button site-button-sm bg-foreground text-white">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Other({
  label,
  isNumber,
  value,
  onChange,
  ...input
}: {
  label: string;
  isNumber?: boolean;
  value: string;
  onChange: (value: string) => void;
} & Pick<React.ComponentProps<"input">, "placeholder" | "maxLength">) {
  return (
    <label className="flex min-h-13 items-center gap-2 rounded-full border-[1.5px] border-line-strong px-4.5 text-sm font-medium focus-within:border-foreground">
      Other
      <input
        aria-label={label}
        inputMode={isNumber ? "numeric" : undefined}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full min-w-0 bg-transparent text-right text-base font-normal"
        {...input}
      />
      {isNumber && "days"}
    </label>
  );
}
