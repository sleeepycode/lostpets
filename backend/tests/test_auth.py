def register(client, email='first@example.com', password='StrongPass123!'):
    r = client.post('/api/auth/register', json={
        'full_name': 'Иван Иванов', 'email': email, 'password': password})
    assert r.status_code == 201, r.text
    return r.json()


def headers(tokens):
    return {'Authorization': f"Bearer {tokens['access_token']}"}


def test_registration_login_and_me(client):
    data = register(client)
    assert data['access_token'] != data['refresh_token']
    assert client.get('/api/auth/me').status_code == 401
    assert client.get('/api/auth/me', headers=headers(data)).json()['email'] == 'first@example.com'
    assert client.post('/api/auth/register', json={
        'full_name': 'Duplicate', 'email': 'first@example.com', 'password': 'AnotherPass123!'}).status_code == 409
    assert client.post('/api/auth/login', json={
        'email': 'first@example.com', 'password': 'bad'}).status_code == 401
    assert client.post('/api/auth/login', json={
        'email': 'first@example.com', 'password': 'StrongPass123!'}).status_code == 200
    assert client.post('/api/auth/register', json={
        'full_name': 'Name', 'email': 'other@example.com', 'password': 'tiny'}).status_code == 422


def test_refresh_rotation_and_logout(client):
    tokens = register(client)
    r = client.post('/api/auth/refresh', json={'refresh_token': tokens['refresh_token']})
    assert r.status_code == 200, r.text
    updated = r.json()
    assert updated['refresh_token'] != tokens['refresh_token']
    assert client.post('/api/auth/refresh', json={'refresh_token': tokens['refresh_token']}).status_code == 401
    assert client.post('/api/auth/logout', json={'refresh_token': updated['refresh_token']}, headers=headers(updated)).status_code == 204
    assert client.post('/api/auth/refresh', json={'refresh_token': updated['refresh_token']}).status_code == 401
    assert client.post('/api/auth/refresh', json={'refresh_token': 'x' * 80}).status_code == 401


def test_animal_permissions_and_crud(client):
    first = register(client)
    second = register(client, 'second@example.com')
    data = {'name': 'Барсик', 'type': 'Кошка', 'status': 'lost',
            'city': 'Москва', 'description': 'Потерялся возле парка'}
    assert client.get('/api/animals').status_code == 200
    assert client.post('/api/animals', json=data).status_code == 401
    assert client.post('/api/animals', json={**data,'owner_id': second['user']['id']}, headers=headers(first)).status_code == 403
    r = client.post('/api/animals', json=data, headers=headers(first))
    assert r.status_code == 201, r.text
    aid = r.json()['id']
    assert r.json()['owner_id'] == first['user']['id']
    assert client.get(f'/api/animals/{aid}').status_code == 200
    assert client.get('/api/animals?type=Кошка&status=lost').json()[0]['id'] == aid
    assert client.patch(f'/api/animals/{aid}', json={'city': 'Казань'}, headers=headers(second)).status_code == 403
    assert client.delete(f'/api/animals/{aid}', headers=headers(second)).status_code == 403
    assert client.delete(f"/api/users/{first['user']['id']}", headers=headers(first)).status_code == 409
    assert client.patch(f'/api/animals/{aid}', json={'status': 'found'}, headers=headers(first)).status_code == 200
    assert client.patch(f'/api/animals/{aid}', json={'name': '  '}, headers=headers(first)).status_code == 422
    assert client.delete(f'/api/animals/{aid}', headers=headers(first)).status_code == 204
    assert client.get(f'/api/animals/{aid}').status_code == 404
    assert client.delete(f"/api/users/{first['user']['id']}", headers=headers(first)).status_code == 204


def test_user_permissions_and_invalid_access(client):
    first = register(client)
    second = register(client, 'second@example.com')
    uid = first['user']['id']
    assert client.get('/api/users').status_code == 401
    assert len(client.get('/api/users', headers=headers(first)).json()) == 1
    assert client.get(f'/api/users/{uid}', headers=headers(second)).status_code == 403
    assert client.patch(f'/api/users/{uid}', json={'full_name': 'Другой'}, headers=headers(second)).status_code == 403
    assert client.patch(f'/api/users/{uid}', json={'full_name': 'Пётр'}, headers=headers(first)).status_code == 200
    assert client.get('/api/auth/me', headers={'Authorization': 'Bearer invalid'}).status_code == 401
    assert client.get('/api/auth/me', headers={'Authorization': f"Bearer {first['refresh_token']}"}).status_code == 401


def test_expired_refresh_and_wrong_session_owner(client):
    from app.core.config import get_settings
    settings = get_settings()
    previous = settings.refresh_days
    try:
        settings.refresh_days = -1
        expired = register(client, 'expired@example.com')
    finally:
        settings.refresh_days = previous
    assert client.post('/api/auth/refresh', json={'refresh_token': expired['refresh_token']}).status_code == 401
    first = register(client, 'logout-first@example.com')
    second = register(client, 'logout-second@example.com')
    assert client.post('/api/auth/logout', json={'refresh_token': first['refresh_token']}, headers=headers(second)).status_code == 401
    assert client.post('/api/auth/refresh', json={'refresh_token': first['refresh_token']}).status_code == 200
