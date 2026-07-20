insert into public.tags(slug,name,type) values
('hien-dai','Hiện đại','genre'),('chua-lanh','Chữa lành','genre'),('slow-burn','Slow burn','genre'),
('thanh-xuan','Thanh xuân','genre'),('truong-thanh','Trưởng thành','genre'),('co-trang','Cổ trang','genre'),
('noi-dung-18','Nội dung 18+','warning'),('sang-chan-tam-ly','Sang chấn tâm lý','warning')
on conflict do nothing;
