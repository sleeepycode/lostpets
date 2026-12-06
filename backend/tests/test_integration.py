from io import BytesIO
from PIL import Image


def register(client, email):
    r = client.post('/api/auth/register', json={
        'full_name':'Иван Иванов', 'email':email, 'password':'StrongPass123!'})
    assert r.status_code == 201, r.text
    return r.json()


def auth(tokens):
    return {'Authorization': f"Bearer {tokens['access_token']}"}


def test_fullstack_api_crud_upload_and_permissions(client):
    user1 = register(client, 'lab5first@example.com')
    user2 = register(client, 'lab5second@example.com')
    pic = Image.new('RGB', (12, 12), '#eeaa22')
    stream = BytesIO()
    pic.save(stream, format='PNG')
    upload = client.post('/api/photos', files={'file': ('cat.png', stream.getvalue(), 'image/png')}, headers=auth(user1))
    assert upload.status_code == 201, upload.text
    url = upload.json()['photo_url']
    assert '/media/' in url
    from urllib.parse import urlparse
    assert client.get(urlparse(url).path).status_code == 200
    payload = {'name':'Барсик','type':'Кошка','status':'lost','city':'Москва',
               'description':'Рыжий кот возле парка', 'photo_url': url}
    r = client.post('/api/animals', json=payload, headers=auth(user1))
    assert r.status_code == 201, r.text
    item = r.json()
    assert item['photo_url'] == url
    assert item['owner_id'] == user1['user']['id']
    assert client.get(f"/api/animals/{item['id']}").status_code == 200
    assert len(client.get('/api/animals').json()) == 1
    assert client.patch(f"/api/animals/{item['id']}",json={'city':'Казань'},headers=auth(user2)).status_code == 403
    r = client.patch(f"/api/animals/{item['id']}",json={'city':'Казань'},headers=auth(user1))
    assert r.status_code == 200 and r.json()['city'] == 'Казань'
    assert client.delete(f"/api/animals/{item['id']}",headers=auth(user2)).status_code == 403
    assert client.delete(f"/api/animals/{item['id']}",headers=auth(user1)).status_code == 204
    assert client.get('/api/animals').json() == []
    assert client.patch(f"/api/users/{user1['user']['id']}", json={'full_name':'Иван Петров'}, headers=auth(user1)).status_code == 200
    assert client.delete(f"/api/users/{user1['user']['id']}",headers=auth(user1)).status_code == 204


def test_photo_upload_rejects_bad_file(client):
    user = register(client, 'badfile@example.com')
    assert client.post('/api/photos',files={'file':('x.png',b'not an image','image/png')}).status_code == 401
    bad = client.post('/api/photos',files={'file':('x.png',b'not an image','image/png')},headers=auth(user))
    assert bad.status_code == 422
