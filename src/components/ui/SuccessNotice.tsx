type SuccessNoticeProps = {
  //Título en negrita (ej. "Usuario registrado"); sin él, el mensaje se muestra solo
  title?: string;
  message: string;
  onDismiss: () => void;
};

//Aviso de éxito que la persona puede cerrar. Usa los estilos .user-notice de components.css,
//los mismos de Usuarios, Catálogos y Consultar espacios
const SuccessNotice = ({ title, message, onDismiss }: SuccessNoticeProps) => (
  <div className="user-notice user-notice--success" role="status">
    <span className="user-notice__icon" aria-hidden="true">✓</span>
    <div>
      {title && <p className="user-notice__title">{title}</p>}
      <p className={title ? 'user-notice__message' : 'user-notice__title'}>{message}</p>
    </div>
    <button type="button" className="user-notice__dismiss" aria-label="Cerrar mensaje" onClick={onDismiss}>
      ×
    </button>
  </div>
);

export default SuccessNotice;
