import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { recuperarPassword, restablecerPassword } from '../../Services/Auth/passwordRecovery';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import PasswordInput from '../ui/PasswordInput';

type CambiarContrasenaModalProps = {
  email: string;
  onClose: () => void;
};

const PASSWORD_HINT = 'Debe tener al menos 8 caracteres, una minúscula, una mayúscula y un número.';

const CambiarContrasenaModal = ({ email, onClose }: CambiarContrasenaModalProps) => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [success, setSuccess] = useState(false);

  const enviarCodigo = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await recuperarPassword(email);
      setSent(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo enviar el código.');
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void enviarCodigo();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [enviarCodigo]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setPasswordError('');

    if (!token.trim()) {
      setError('Ingresa el código recibido por correo.');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
      setPasswordError('La contraseña debe tener al menos 8 caracteres, una minúscula, una mayúscula y un número.');
      return;
    }

    setLoading(true);
    try {
      await restablecerPassword({ email, token: token.trim(), newPassword });
      setSuccess(true);
      setSent(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo cambiar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open title="Cambiar contraseña" onClose={onClose}>
      <form className="user-form cancelar-reserva-form" onSubmit={handleSubmit}>
        {success ? (
          <div className="user-notice user-notice--success">
            <span className="user-notice__icon" aria-hidden="true">✓</span>
            <div>
              <p className="user-notice__title">Contraseña cambiada</p>
              <p className="user-notice__message">Tu contraseña fue restablecida correctamente.</p>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="user-notice user-notice--error" role="alert">
                <span className="user-notice__icon" aria-hidden="true">!</span>
                <div>
                  <p className="user-notice__title">No se pudo completar la solicitud</p>
                  <p className="user-notice__message">{error}</p>
                </div>
              </div>
            )}

            {loading && !sent && (
              <p className="modal__text" role="status">Enviando el código a tu correo...</p>
            )}

            {!sent && !loading && (
              <div className="user-notice user-notice--error" role="status">
                <span className="user-notice__icon" aria-hidden="true">!</span>
                <div>
                  <p className="user-notice__title">No se pudo enviar el código</p>
                  <p className="user-notice__message">Puedes intentar enviar el código nuevamente.</p>
                </div>
              </div>
            )}

            {sent && (
              <>
                <div className="user-notice user-notice--success">
                  <span className="user-notice__icon" aria-hidden="true">✓</span>
                  <div>
                    <p className="user-notice__title">Código enviado</p>
                    <p className="user-notice__message">Se envió un código a tu correo para cambiar la contraseña.</p>
                  </div>
                </div>

                <Input
                  label="Código"
                  name="token"
                  value={token}
                  onChange={(event) => setToken(event.currentTarget.value)}
                  placeholder="Ingresa el código"
                  autoComplete="one-time-code"
                  disabled={loading}
                />
                <PasswordInput
                  label="Nueva contraseña"
                  name="newPassword"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.currentTarget.value)}
                  placeholder="Ingresa tu nueva contraseña"
                  autoComplete="new-password"
                  hint={PASSWORD_HINT}
                  error={passwordError}
                  disabled={loading}
                />
              </>
            )}
          </>
        )}

        <div className="user-form__actions">
          {success ? (
            <Button variant="primary" onClick={onClose}>Cerrar</Button>
          ) : (
            <>
              {!sent && (
                <Button variant="secondary" onClick={() => void enviarCodigo()} disabled={loading}>
                  {loading ? 'Enviando...' : 'Reintentar'}
                </Button>
              )}
              {sent && (
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Guardando...' : 'Cambiar contraseña'}
                </Button>
              )}
              <Button variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default CambiarContrasenaModal;
