-- Aplicada em 2026-11-27. Canais "room:*" privados: só usuários logados.
create policy "room_receive_authenticated" on realtime.messages
  for select to authenticated using (realtime.topic() like 'room:%');
create policy "room_send_authenticated" on realtime.messages
  for insert to authenticated with check (realtime.topic() like 'room:%');
