const text: Record<string, string> = {
  save: "没记下来，再试一次。",
  name: "给它起个不超过 20 个字的名字。",
  city: "没找到这个地方，换个城市名再试。",
  form: "有一项没选对，再看一眼。",
  photo: "图片用 jpg、png 或 webp，并且小于 5MB。",
  note: "日记写一句，不超过 300 字。",
};

export function Banner({ code }: { code?: string }) {
  if (!code || !text[code]) return null;
  return <p className="banner">{text[code]}</p>;
}
