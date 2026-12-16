import LegalShell from "@/components/LegalShell";

export const metadata = { title: "Términos y condiciones" };

export default function TerminosPage() {
  return (
    <LegalShell title="Términos y condiciones">
      <section>
        <h2>1. Pedidos por WhatsApp</h2>
        <p>Al realizar un pedido en JuanCarlitos Online aceptas coordinar el pago y la entrega por WhatsApp. El pedido se considera registrado cuando recibes tu número de pedido en pantalla; la disponibilidad y el precio final se confirman contigo antes del pago.</p>
      </section>
      <section>
        <h2>2. Precios y disponibilidad</h2>
        <p>Los precios están expresados en la moneda mostrada en cada producto. El stock se reserva al registrar el pedido y puede variar hasta la confirmación por WhatsApp si hubiera incidencias.</p>
      </section>
      <section>
        <h2>3. Pago</h2>
        <p>Las formas de pago aceptadas (transferencia, efectivo u otras) se informan por WhatsApp según las indicaciones vigentes de la tienda.</p>
      </section>
      <section>
        <h2>4. Entrega</h2>
        <p>Los plazos y costos de entrega se coordinan por WhatsApp según la dirección indicada en el pedido.</p>
      </section>
    </LegalShell>
  );
}
