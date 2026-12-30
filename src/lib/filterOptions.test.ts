import { describe, expect, it } from "vitest";
import { filterOptions } from "./filterOptions";

describe("filterOptions", () => {
  const options = ["Banana 香蕉", "apple 苹果", "Cherry 樱桃", "Apple Pie 苹果派"];

  it("空查询返回原列表", () => {
    expect(filterOptions(options, "  ")).toEqual(options);
  });

  it("不区分大小写子串匹配，前缀命中优先", () => {
    expect(filterOptions(options, "apple")).toEqual(["apple 苹果", "Apple Pie 苹果派"]);
  });

  it("支持中文搜索", () => {
    expect(filterOptions(options, "苹果")).toEqual(["apple 苹果", "Apple Pie 苹果派"]);
  });

  it("无命中返回空数组", () => {
    expect(filterOptions(options, "zzz")).toEqual([]);
  });
});
