import { Injectable, inject } from '@angular/core';
import { WebApiService } from './app-web-api.service';

interface LovItem {
  group: string;
  text: string;
  value: string;
  active: string;
  dispOrder: number;
  keyType: string;
}

@Injectable({ providedIn: 'root' })
export class AppLovService {
  private api = inject(WebApiService);
  private LovList: LovItem[] = [];

  async setLovInLocal(): Promise<void> {
    const res: any = await this.api.get('lov/fetchLovGroup');
    if (res?.status === 'SUCCESS' && Array.isArray(res.result)) {
      const all: LovItem[] = [];
      for (const group of res.result) {
        const details: any = await this.api.get(`lov/fetchLovGroupByCode/${group}`);
        if (details?.status === 'SUCCESS' && Array.isArray(details.result)) {
          all.push(...details.result);
        }
      }
      this.LovList = all;
      localStorage.setItem('appLovMaster', JSON.stringify(all));
    }
  }

  clearLovInLocal(): void {
    this.LovList = [];
    localStorage.removeItem('appLovMaster');
  }

  async getLovByGrpCode(groups: string[]): Promise<Record<string, LovItem[]>> {
    if (this.LovList.length === 0) {
      const cached = localStorage.getItem('appLovMaster');
      if (cached) {
        this.LovList = JSON.parse(cached);
      } else {
        await this.setLovInLocal();
      }
    }

    const result: Record<string, LovItem[]> = {};
    for (const group of groups) {
      result[group] = this.LovList
        .filter(item => item.group === group && item.active !== 'N')
        .sort((a, b) => a.dispOrder - b.dispOrder);
    }
    return result;
  }

  getLovItemDescription(group: string, value: string): string {
    const all = localStorage.getItem('appLovMaster');
    if (!all) return value;
    const list: LovItem[] = JSON.parse(all);
    const item = list.find(i => i.group === group && i.value === value);
    return item?.text || value;
  }
}
