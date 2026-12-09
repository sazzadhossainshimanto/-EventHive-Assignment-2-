export interface Ievent {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  available_seats : number;
  total_seats: number;
  price: number;
  organizer_id: number;
}