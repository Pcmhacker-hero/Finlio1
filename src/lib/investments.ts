export interface Investment {
  id: string;
  user_id: string;
  investment_name: string;
  investment_type: string;
  invested_amount: number;
  current_value: number;
  purchase_date: string;
  created_at: string;
}

const STORAGE_KEY_PREFIX = "finlio_investments_";

function getStorageKey(userId: string): string {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

export async function getInvestments(userId: string): Promise<Investment[]> {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const items: Investment[] = JSON.parse(raw);
    return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (err) {
    console.error("Failed to load investments from storage:", err);
    return [];
  }
}

export async function addInvestment(
  userId: string,
  data: Omit<Investment, "id" | "user_id" | "created_at">
): Promise<Investment> {
  const current = await getInvestments(userId);
  const newInvestment: Investment = {
    ...data,
    id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    user_id: userId,
    created_at: new Date().toISOString(),
  };
  const updated = [newInvestment, ...current];
  localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));
  return newInvestment;
}

export async function updateInvestment(
  userId: string,
  id: string,
  data: Partial<Omit<Investment, "id" | "user_id" | "created_at">>
): Promise<void> {
  const current = await getInvestments(userId);
  const updated = current.map((item) => (item.id === id ? { ...item, ...data } : item));
  localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));
}

export async function deleteInvestment(userId: string, id: string): Promise<void> {
  const current = await getInvestments(userId);
  const updated = current.filter((item) => item.id !== id);
  localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));
}
