declare namespace API {
  type Obj = { [key: string]: any };
  /** 分页结构 */
  type PageObj = {
    list: unknown;
    page: number;
    pageSize: number;
    count: number;
    total: number;
  };

  type SendCodeReq = {
    category: string;
    mobile: string;
    country_code: string;
  };
}
