import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonAlert,
  IonSpinner,
  IonIcon,
  IonGrid,
  IonRow,
  IonCol,
  IonToast,
  IonText,
  IonCheckbox,
} from '@ionic/react';
import { logInOutline, personOutline, lockClosedOutline, bugOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser, clearError } from '../store/slices/authSlice';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [debugMode, setDebugMode] = useState(false);
  
  const dispatch = useAppDispatch();
  const history = useHistory();
  const { isLoading, error, isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      setToastMessage('¡Login exitoso! Redirigiendo...');
      setShowToast(true);
      setTimeout(() => {
        history.push('/home');
      }, 1000);
    }
  }, [isAuthenticated, history]);

  useEffect(() => {
    if (error) {
      setShowAlert(true);
    }
  }, [error]);

  const testApiConnection = async () => {
    try {
      const response = await fetch('https://localhost:7142/api/Auth/info');
      if (response.ok) {
        setToastMessage('✅ API está disponible');
      } else {
        setToastMessage(`⚠️ API responde con status: ${response.status}`);
      }
    } catch (err) {
      setToastMessage('❌ No se puede conectar a la API');
    }
    setShowToast(true);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim() || !password.trim()) {
      setToastMessage('Por favor, completa todos los campos');
      setShowToast(true);
      return;
    }

    if (debugMode) {
      console.log('🐛 Modo Debug - Intentando login...');
      console.log('Usuario:', username);
      console.log('API URL:', 'https://localhost:7142/api/Auth/login');
    }

    try {
      // Intentar login con la API real
      const result = await dispatch(loginUser({ username, password })).unwrap();
      
      if (debugMode) {
        console.log('🐛 Resultado del login:', result);
      }
      
      setToastMessage('¡Login exitoso con API!');
      setShowToast(true);
      
    } catch (err: any) {
      if (debugMode) {
        console.log('🐛 Error capturado:', err);
      }
      
      // El error ya se maneja en Redux, pero podemos agregar lógica adicional aquí
      console.error('Error en login:', err);
    }
  };

  const handleCloseAlert = () => {
    setShowAlert(false);
    dispatch(clearError());
  };

  const fillTestCredentials = (type: 'admin' | 'comprador') => {
    if (type === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setUsername('comprador');
      setPassword('comprador123');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Banisi Inventory - Login Real</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent fullscreen className="ion-padding">
        <IonGrid>
          <IonRow className="ion-justify-content-center">
            <IonCol size="12" sizeMd="6" sizeLg="4">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  margin: '0 auto 1rem',
                  backgroundColor: '#e91e63',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '2rem',
                  fontWeight: 'bold'
                }}>
                  BANISI
                </div>
                <h1 style={{ color: '#e91e63', marginTop: '1rem' }}>
                  Siempre fácil
                </h1>
                <IonText color="medium">
                  <p>Conectando con API: https://localhost:7142</p>
                </IonText>
              </div>

              {/* Debug Controls */}
              {/*<IonCard>
                <IonCardContent>
                  <IonItem>
                    <IonIcon icon={bugOutline} slot="start" />
                    <IonLabel>Modo Debug</IonLabel>
                    <IonCheckbox 
                      checked={debugMode} 
                      onIonChange={(e) => setDebugMode(e.detail.checked)}
                    />
                  </IonItem>
                  <IonButton 
                    expand="block" 
                    fill="outline" 
                    size="small"
                    onClick={testApiConnection}
                  >
                    Probar Conexión API
                  </IonButton>
                </IonCardContent>
              </IonCard>
*/}
              {/* Login Form */}
              <IonCard>
                <IonCardHeader>
                  <IonCardTitle>Iniciar Sesión con API</IonCardTitle>
                </IonCardHeader>
                
                <IonCardContent>
                  <form onSubmit={handleLogin}>
                    <IonItem>
                      <IonIcon icon={personOutline} slot="start" />
                      <IonLabel position="stacked">Usuario</IonLabel>
                      <IonInput
                        type="text"
                        value={username}
                        onIonInput={(e) => setUsername(e.detail.value!)}
                        placeholder="Ingresa tu usuario"
                        required
                      />
                    </IonItem>

                    <IonItem>
                      <IonIcon icon={lockClosedOutline} slot="start" />
                      <IonLabel position="stacked">Contraseña</IonLabel>
                      <IonInput
                        type="password"
                        value={password}
                        onIonInput={(e) => setPassword(e.detail.value!)}
                        placeholder="Ingresa tu contraseña"
                        required
                      />
                    </IonItem>

                    <IonButton 
                      expand="block" 
                      type="submit" 
                      style={{ marginTop: '1rem' }}
                      disabled={isLoading}
                      color="primary"
                    >
                      {isLoading ? (
                        <>
                          <IonSpinner name="crescent" />
                          <span style={{ marginLeft: '8px' }}>Conectando...</span>
                        </>
                      ) : (
                        <>
                          <IonIcon icon={logInOutline} slot="start" />
                          Iniciar Sesión
                        </>
                      )}
                    </IonButton>
                  </form>
                </IonCardContent>
              </IonCard>

              {/* Credenciales de prueba */}
              <IonCard style={{ marginTop: '1rem' }}>
                <IonCardHeader>
                  <IonCardTitle>Credenciales de Prueba</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                    <IonButton 
                      size="small" 
                      fill="outline"
                      onClick={() => fillTestCredentials('admin')}
                    >
                      Admin
                    </IonButton>
                    <IonButton 
                      size="small" 
                      fill="outline"
                      onClick={() => fillTestCredentials('comprador')}
                    >
                      Comprador
                    </IonButton>
                  </div>
                  
                  <IonText color="medium">
                    <p><strong>Admin:</strong> admin / admin123</p>
                    <p><strong>Comprador:</strong> comprador / comprador123</p>
                    <p style={{ fontSize: '0.8em', marginTop: '10px' }}>
                      ℹ️ Estas credenciales deben existir en tu base de datos
                    </p>
                  </IonText>
                </IonCardContent>
              </IonCard>

              {/* Estado de la conexión */}
               {/* {debugMode && (
                <IonCard style={{ marginTop: '1rem' }}>
                  <IonCardHeader>
                    <IonCardTitle>Estado Debug</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <p><strong>Estado:</strong> {isLoading ? 'Cargando...' : 'Listo'}</p>
                    <p><strong>Autenticado:</strong> {isAuthenticated ? 'Sí' : 'No'}</p>
                    <p><strong>Token:</strong> {localStorage.getItem('token') ? 'Presente' : 'No hay'}</p>
                    {error && <p><strong>Error:</strong> {error}</p>}
                  </IonCardContent>
                </IonCard>
              )}*/}

            </IonCol>
          </IonRow>
        </IonGrid>

        <IonAlert
          isOpen={showAlert}
          onDidDismiss={handleCloseAlert}
          header="Error de Autenticación"
          message={error || "Error desconocido"}
          buttons={['OK']}
        />

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="top"
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;