
import React, { useEffect, useState } from 'react';
import { IonContent, IonPage, IonText, IonButton } from '@ionic/react';
import { useHistory } from 'react-router-dom';

const SplashScreen: React.FC = () => {
  const history = useHistory();
  const [showSkip, setShowSkip] = useState(false);

  useEffect(() => {
    // Mostrar botón "Continuar" después de 2 segundos
    const showSkipTimer = setTimeout(() => {
      setShowSkip(true);
    }, 2000);

    // Auto-continuar después de 5 segundos (más tiempo para ver)
    const autoTimer = setTimeout(() => {
      handleContinue();
    }, 5000);

    return () => {
      clearTimeout(showSkipTimer);
      clearTimeout(autoTimer);
    };
  }, []);

  const handleContinue = () => {
    const token = localStorage.getItem('token');
    if (token) {
      history.push('/home');
    } else {
      history.push('/login');
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="banisi-gradient-bg">
        <div style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '20px'
        }}>
          {/* Logo Principal */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '30px'
          }}>
            {/* Icono tipo S de Banisi */}
            <div style={{
              width: '80px',
              height: '80px',
              background: 'white',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '20px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              animation: 'bounce 2s infinite'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                background: '#e91e63',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'rotate(-10deg)'
              }}>
                <span style={{
                  color: 'white',
                  fontSize: '28px',
                  fontWeight: 'bold',
                  transform: 'rotate(10deg)'
                }}>
                  S
                </span>
              </div>
            </div>
            
            {/* Texto BANISI */}
            <IonText>
              <h1 style={{
                color: 'white',
                fontSize: '48px',
                fontWeight: '300',
                margin: 0,
                letterSpacing: '3px',
                animation: 'fadeInRight 1s ease-out'
              }}>
                BANISI
              </h1>
            </IonText>
          </div>

          {/* Tagline */}
          <IonText>
            <p style={{
              color: 'white',
              fontSize: '20px',
              fontStyle: 'italic',
              fontWeight: '300',
              margin: '0 0 40px',
              opacity: 0.95,
              animation: 'fadeInUp 1.5s ease-out'
            }}>
              Siempre fácil
            </p>
          </IonText>

          {/* Subtítulo para la app */}
          <IonText>
            <p style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: '16px',
              margin: '0 0 60px',
              animation: 'fadeInUp 2s ease-out'
            }}>
              Sistema de Inventario
            </p>
          </IonText>

          {/* Botón continuar */}
          {showSkip && (
            <IonButton 
              fill="outline" 
              onClick={handleContinue}
              style={{
                '--color': 'white',
                '--border-color': 'white',
                '--border-radius': '25px',
                '--padding-top': '12px',
                '--padding-bottom': '12px',
                '--padding-start': '24px',
                '--padding-end': '24px',
                animation: 'fadeInUp 0.5s ease-out',
                marginBottom: '40px'
              }}
            >
              Continuar
            </IonButton>
          )}

          {/* Indicador de carga */}
          {!showSkip && (
            <div style={{
              marginBottom: '40px'
            }}>
              <div style={{
                width: '100px',
                height: '4px',
                background: 'rgba(255,255,255,0.3)',
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: '40px',
                  height: '100%',
                  background: 'white',
                  borderRadius: '2px',
                  animation: 'loading 1.5s infinite ease-in-out'
                }}></div>
              </div>
              <IonText>
                <p style={{
                  color: 'rgba(255,255,255,0.8)',
                  fontSize: '14px',
                  margin: '10px 0 0',
                  animation: 'pulse 2s infinite'
                }}>
                  Cargando...
                </p>
              </IonText>
            </div>
          )}

          {/* Versión */}
          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%)'
          }}>
            <IonText>
              <p style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: '12px',
                margin: 0
              }}>
                Versión 1.0.0 (Inventory System)
              </p>
            </IonText>
          </div>
        </div>

        <style>{`
          @keyframes loading {
            0% { transform: translateX(-60px); }
            50% { transform: translateX(60px); }
            100% { transform: translateX(-60px); }
          }
          
          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-10px); }
            60% { transform: translateY(-5px); }
          }
          
          @keyframes fadeInRight {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
          }
        `}</style>
      </IonContent>
    </IonPage>
  );
};

export default SplashScreen;