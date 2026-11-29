def new_user(client, email='test@example.com'):
    response = client.post('/api/users', json={'full_name': 'Иван Иванов', 'email': email})
    assert response.status_code == 201, response.text
    return response.json()


def new_animal(client, owner_id):
    response = client.post('/api/animals', json={
        'owner_id': owner_id, 'name': 'Барсик', 'type': 'Кошка',
        'status': 'lost', 'city': 'Москва', 'description': 'Потерялся возле дома',
    })
    assert response.status_code == 201, response.text
    return response.json()


def test_health(client):
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_users_full_crud_and_unique_email(client):
    user = new_user(client)
    uid = user['id']
    assert client.get(f'/api/users/{uid}').json()['full_name'] == 'Иван Иванов'
    assert len(client.get('/api/users').json()) == 1
    assert client.post('/api/users', json={'full_name': 'Другой', 'email': 'test@example.com'}).status_code == 409
    updated = client.patch(f'/api/users/{uid}', json={'full_name': 'Иван Петров'})
    assert updated.status_code == 200
    assert updated.json()['full_name'] == 'Иван Петров'
    assert client.delete(f'/api/users/{uid}').status_code == 204
    assert client.get(f'/api/users/{uid}').status_code == 404


def test_animals_crud_filter_and_relationship(client):
    user = new_user(client)
    animal = new_animal(client, user['id'])
    aid = animal['id']
    assert animal['owner_id'] == user['id']
    assert client.get(f'/api/animals/{aid}').json()['name'] == 'Барсик'
    assert len(client.get('/api/animals?type=Кошка&status=lost').json()) == 1
    assert client.get('/api/animals?type=Собака').json() == []
    assert client.patch(f'/api/animals/{aid}', json={'status': 'found'}).json()['status'] == 'found'
    assert client.delete(f'/api/users/{user["id"]}').status_code == 409
    assert client.delete(f'/api/animals/{aid}').status_code == 204
    assert client.get(f'/api/animals/{aid}').status_code == 404
    assert client.delete(f'/api/users/{user["id"]}').status_code == 204


def test_invalid_requests_and_missing_fk(client):
    assert client.post('/api/animals', json={
        'owner_id': 999, 'name': 'Бим', 'type': 'Собака',
        'status': 'found', 'city': 'Казань', 'description': 'Найден',
    }).status_code == 404
    user = new_user(client)
    assert client.post('/api/animals', json={
        'owner_id': user['id'], 'name': 'Бим', 'type': 'Попугай',
        'status': 'found', 'city': 'Казань', 'description': 'Найден',
    }).status_code == 422
    animal = new_animal(client, user['id'])
    assert client.patch(f'/api/animals/{animal["id"]}', json={'owner_id': 999}).status_code == 404
    assert client.patch(f'/api/animals/{animal["id"]}', json={'name': None}).status_code == 422
    assert client.get('/api/animals/9999').status_code == 404
    assert client.delete('/api/users/9999').status_code == 404
    assert client.get('/api/users?limit=0').status_code == 422


def test_whitespace_validation(client):
    assert client.post('/api/users', json={'full_name': '  ', 'email': 'valid@example.com'}).status_code == 422
    user = new_user(client)
    assert client.post('/api/animals', json={
        'owner_id': user['id'], 'name': '    ', 'type': 'Кошка',
        'status': 'lost', 'city': 'Москва', 'description': 'Описание'
    }).status_code == 422
    animal = new_animal(client, user['id'])
    assert client.patch(f'/api/animals/{animal["id"]}', json={'description': '   '}).status_code == 422
