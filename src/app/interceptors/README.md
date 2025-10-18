# Interceptor de Autorización JWT

## Descripción

Este interceptor automáticamente agrega el header `Authorization: Bearer <token>` a todas las peticiones HTTP que requieren autenticación.

## Funcionamiento

### Archivos principales:
- `auth.interceptor.ts` - Interceptor funcional que agrega el token JWT
- `auth.service.ts` - Servicio que maneja la autenticación y tokens

### Cómo funciona:

1. **Interceptor automático**: Todas las peticiones HTTP pasan por el interceptor
2. **Verificación de token**: El interceptor verifica si existe un token en localStorage
3. **Header automático**: Si existe un token, se agrega automáticamente el header `Authorization: Bearer <token>`
4. **Peticiones sin token**: Si no hay token, la petición continúa sin el header de autorización

### Ejemplo de uso:

```typescript
// En cualquier servicio HTTP
constructor(private http: HttpClient) {}

// Esta petición automáticamente incluirá el header Authorization si hay un token
getProducts(): Observable<any> {
  return this.http.get('/api/products');
}

// También funciona con POST, PUT, DELETE, etc.
createProduct(data: any): Observable<any> {
  return this.http.post('/api/products', data);
}
```

### Métodos del AuthService:

```typescript
// Obtener el token actual
getToken(): string | null

// Verificar si el usuario está autenticado
isAuthenticated(): boolean

// Verificar si el token ha expirado
isTokenExpired(): boolean

// Renovar el token
refreshToken(): Observable<any>

// Limpiar token expirado
clearExpiredToken()

// Cerrar sesión
logout()
```

### Configuración:

El interceptor está configurado en `app.ts`:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
  ],
};
```

## Beneficios

- ✅ **Automático**: No necesitas agregar manualmente el header en cada petición
- ✅ **Centralizado**: Toda la lógica de autorización está en un lugar
- ✅ **Seguro**: Maneja tokens expirados automáticamente
- ✅ **Flexible**: Funciona con todos los métodos HTTP
- ✅ **Mantenible**: Fácil de modificar y extender

## Notas importantes

- El interceptor solo agrega el header si existe un token válido
- Las peticiones públicas (sin autenticación) funcionan normalmente
- El token se almacena en localStorage para persistencia
- Se incluye validación de expiración del token JWT 