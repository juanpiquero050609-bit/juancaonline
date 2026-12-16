import LegalShell from "@/components/LegalShell";

export const metadata = { title: "Política de privacidad" };

export default function PrivacidadPage() {
  return (
    <LegalShell title="Política de privacidad">
      <section>
        <h2>Datos que recogemos</h2>
        <p>Al hacer un pedido recogemos tu nombre, teléfono, dirección de entrega y notas. Estos datos se usan únicamente para gestionar tu pedido y coordinar el pago y la entrega por WhatsApp.</p>
      </section>
      <section>
        <h2>Uso y conservación</h2>
        <p>No vendemos tus datos. Conservamos la información de pedidos el tiempo necesario para fines contables y de atención al cliente. Puedes solicitar acceso o eliminación escribiéndonos por WhatsApp.</p>
      </section>
      <section>
        <h2>Cookies y almacenamiento local</h2>
        <p>Usamos el almacenamiento local de tu navegador para recordar tu carrito y productos vistos. Puedes borrarlo en cualquier momento desde los ajustes de tu navegador.</p>
      </section>
    </LegalShell>
  );
}
