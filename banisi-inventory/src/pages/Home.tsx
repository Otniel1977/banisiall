import React from 'react';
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
  IonButton,
  IonIcon,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonLabel,
  IonButtons,
  IonItem,
  IonList,
  IonAvatar,
} from '@ionic/react';
import { 
  logOutOutline, 
  personOutline, 
  storefront, 
  timeOutline,
  sparklesOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';

const Home: React.FC = () => {
  const dispatch = useAppDispatch();
  const history = useHistory();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleNavigate = (path: string) => {
    console.log('Navegando a:', path);
    history.push(path);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ 
          '--background': 'linear-gradient(45deg, #e91e63, #ad1457)',
          '--color': 'white'
        }}>
          <IonTitle>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '0.5rem',
                fontWeight: 'bold',
                color: '#e91e63',
                fontSize: '0.8rem'
              }}>
                B
              </div>
              Banisi Inventory
            </div>
          </IonTitle>
          <IonButtons slot="end">
            <IonChip style={{ '--background': 'rgba(255,255,255,0.2)', '--color': 'white' }}>
              <IonAvatar style={{ width: '24px', height: '24px' }}>
                <div style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: 'white',
                  color: '#e91e63',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '0.7rem'
                }}>
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              </IonAvatar>
              <IonLabel>{user?.username || 'Usuario'}</IonLabel>
            </IonChip>
            <IonButton fill="clear" onClick={handleLogout}>
              <IonIcon icon={logOutOutline} style={{ color: 'white' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Hero Section */}
        <div style={{ 
          background: 'linear-gradient(135deg, #e91e63 0%, #ad1457 100%)',
          padding: '3rem 1rem',
          color: 'white',
          textAlign: 'center'
        }}>
          <h1 style={{ 
            margin: '0 0 0.5rem 0', 
            fontSize: '2.5rem',
            fontWeight: '300'
          }}>
            ¡Bienvenido de vuelta!
          </h1>
          <p style={{ 
            margin: 0, 
            opacity: 0.9,
            fontSize: '1.2rem'
          }}>
            {user?.fullName || user?.username}
          </p>
          <p style={{ 
            margin: '0.5rem 0 0 0', 
            opacity: 0.8,
            fontSize: '1rem'
          }}>
            Siempre fácil - Tu inventario al alcance
          </p>
        </div>

        <IonGrid style={{ padding: '2rem 1rem' }}>
          <IonRow className="ion-justify-content-center">
            <IonCol size="12" sizeMd="8" sizeLg="6">
              {/* Main Action Card */}
              <IonCard style={{ 
                borderRadius: '24px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                overflow: 'hidden',
                marginBottom: '2rem'
              }}>
                <IonCardHeader style={{ 
                  background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  textAlign: 'center',
                  padding: '2rem'
                }}>
                  <IonCardTitle style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '1.5rem'
                  }}>
                    <IonIcon icon={sparklesOutline} style={{ marginRight: '0.5rem', fontSize: '1.8rem' }} />
                    Explorar Productos
                  </IonCardTitle>
                </IonCardHeader>
                
                <IonCardContent style={{ padding: '2rem', textAlign: 'center' }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '20px',
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem auto'
                  }}>
                    <IonIcon icon={storefront} style={{ color: 'white', fontSize: '2.5rem' }} />
                  </div>

                  <h2 style={{ 
                    fontWeight: 'bold', 
                    color: '#333',
                    margin: '0 0 1rem 0'
                  }}>
                    Catálogo de Productos
                  </h2>
                  
                  <p style={{ 
                    color: '#666',
                    fontSize: '1.1rem',
                    lineHeight: '1.6',
                    margin: '0 0 2rem 0'
                  }}>
                    Descubre todos nuestros productos, compara precios de diferentes proveedores y encuentra las mejores ofertas del mercado.
                  </p>

                  <IonButton
                    expand="block"
                    size="large"
                    onClick={() => handleNavigate('/products')}
                    style={{
                      '--background': 'linear-gradient(45deg, #667eea, #764ba2)',
                      '--border-radius': '16px',
                      height: '56px',
                      fontSize: '1.1rem',
                      fontWeight: 'bold'
                    }}
                  >
                    <IonIcon icon={storefront} slot="start" style={{ fontSize: '1.3rem' }} />
                    Ver Catálogo Completo
                  </IonButton>

                  <div style={{
                    background: '#f8f9fa',
                    borderRadius: '12px',
                    padding: '1rem',
                    marginTop: '1.5rem',
                    textAlign: 'left'
                  }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
                      ✨ Características:
                    </h4>
                    <ul style={{ 
                      margin: 0, 
                      paddingLeft: '1.2rem',
                      color: '#666'
                    }}>
                      <li>📦 Productos con múltiples proveedores</li>
                      <li>💰 Comparación de precios automática</li>
                      <li>📊 Stock disponible en tiempo real</li>
                      <li>🔍 Información detallada de cada producto</li>
                    </ul>
                  </div>
                </IonCardContent>
              </IonCard>

              {/* User Info Card */}
              <IonCard style={{ 
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white'
              }}>
                <IonCardHeader>
                  <IonCardTitle style={{ display: 'flex', alignItems: 'center' }}>
                    <IonIcon icon={personOutline} style={{ marginRight: '0.5rem' }} />
                    Mi Perfil
                  </IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  {user ? (
                    <div>
                      <div style={{ 
                        display: 'grid', 
                        gap: '0.8rem',
                        marginBottom: '1rem'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ opacity: 0.8 }}>Usuario:</span>
                          <span style={{ fontWeight: 'bold' }}>{user.username}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ opacity: 0.8 }}>Email:</span>
                          <span style={{ fontWeight: 'bold' }}>{user.email || 'No especificado'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ opacity: 0.8 }}>Rol:</span>
                          <span style={{ fontWeight: 'bold' }}>{user.role || 'Comprador'}</span>
                        </div>
                      </div>
                      
                      <div style={{ 
                        borderTop: '1px solid rgba(255,255,255,0.2)',
                        paddingTop: '1rem',
                        display: 'flex', 
                        alignItems: 'center' 
                      }}>
                        <IonIcon icon={timeOutline} style={{ marginRight: '0.5rem' }} />
                        <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                          Último acceso: {new Date().toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p style={{ margin: 0, opacity: 0.9 }}>
                      Sesión de usuario de prueba activa
                    </p>
                  )}
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Home;