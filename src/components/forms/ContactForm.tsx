"use client"
import { useContact } from "@/app/contact/hooks/useContact";

const ContactForm = () => {
   const { register, handleSubmit, errors, onSubmit, isPending, isSuccess } = useContact();

   return (
      <form onSubmit={onSubmit}>
         <h3>Send Message</h3>
         <div className="messages"></div>
         {isSuccess && (
            <div className="alert alert-success mb-20">
               Your message has been sent successfully. We&apos;ll get back to you soon!
            </div>
         )}
         <div className="row controls">
            <div className="col-12">
               <div className="input-group-meta form-group mb-30">
                  <label htmlFor="">Name*</label>
                  <input type="text" {...register("name")} placeholder="Your Name*" />
                  {errors.name && <p className="form_error">{errors.name.message}</p>}
               </div>
            </div>
            <div className="col-12">
               <div className="input-group-meta form-group mb-30">
                  <label htmlFor="">Email*</label>
                  <input type="email" {...register("email")} placeholder="Email Address*" />
                  {errors.email && <p className="form_error">{errors.email.message}</p>}
               </div>
            </div>
            <div className="col-12">
               <div className="input-group-meta form-group mb-30">
                  <label htmlFor="">Subject*</label>
                  <input type="text" {...register("subject")} placeholder="Subject*" />
                  {errors.subject && <p className="form_error">{errors.subject.message}</p>}
               </div>
            </div>
            <div className="col-12">
               <div className="input-group-meta form-group mb-35">
                  <textarea {...register("message")} placeholder="Your message*"></textarea>
                  {errors.message && <p className="form_error">{errors.message.message}</p>}
               </div>
            </div>
            <div className="col-12">
               <button type="submit" disabled={isPending} className="btn-nine text-uppercase rounded-3 fw-normal w-100">
                  {isPending ? 'Sending...' : 'Send Message'}
               </button>
            </div>
         </div>
      </form>
   )
}

export default ContactForm
